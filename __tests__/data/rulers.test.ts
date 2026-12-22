import { describe, test, expect } from '@jest/globals';
import { getEvents, getPersons, getRegions, getRulersData } from '../../app/utils/data-loader';
import { controlHistory, placeChain, rulersAt, yearSpan } from '../../app/utils/rulers';
import { getEventPeriod } from '../../app/utils/period-detection';
import { parseDateRange } from '../../app/utils/date-parsing';
import { getRulersView, personRule, placeRule, regionRule } from '../../app/utils/rulers-server';
import { yearsBetween } from '../../app/utils/rulers-view';

const data = getRulersData();
const regions = getRegions();
const people = new Set(getPersons().map(person => person.id));
const places = new Set(regions.map(region => region.id));
const powers = new Set(data.powers.map(power => power.id));

/** Event locations that are not places on a map, so they have no page. */
const NOT_PLACES = ['GLOBAL', 'HEAVEN', 'PHARISEE_HOUSE', 'SYNAGOGUE', 'VARIOUS'];

const missing = (ids: string[], known: Set<string>) => Array.from(new Set(ids.filter(id => !known.has(id)))).sort();

describe('links between the data files', () => {
  test('every person named anywhere has an entry', () => {
    const named = [
      ...getEvents().flatMap(event => event.participants),
      ...regions.flatMap(region => region.notable_people),
      ...getPersons().flatMap(person => [...(person.parents ?? []), ...(person.spouses ?? [])]),
      ...data.reigns.flatMap(reign => (reign.ruler ? [reign.ruler] : [])),
    ];
    expect(missing(named, people)).toEqual([]);
  });

  test('every place named anywhere has an entry', () => {
    const named = [
      ...getEvents().map(event => event.location).filter(id => !NOT_PLACES.includes(id)),
      ...regions.flatMap(region => [region.part_of, region.same_as].filter((id): id is string => Boolean(id))),
      ...data.control.map(entry => entry.land),
      ...data.reigns.flatMap(reign => reign.over ?? []),
    ];
    expect(missing(named, places)).toEqual([]);
  });

  test('every power named has an entry, and ids are not repeated', () => {
    expect(missing([...data.reigns, ...data.control].map(item => item.power), powers)).toEqual([]);
    expect(powers.size).toBe(data.powers.length);
    expect(people.size).toBe(getPersons().length);
    expect(places.size).toBe(regions.length);
  });

  test('a reign names a ruler or a line of rulers, not both', () => {
    expect(data.reigns.filter(reign => Boolean(reign.ruler) === Boolean(reign.name))).toEqual([]);
  });

  test('no place lies inside itself', () => {
    regions.forEach(region => {
      const chain = placeChain(regions, region.id);
      const parent = regions.find(other => other.id === chain[chain.length - 1]);
      expect(parent?.part_of ?? parent?.same_as).toBeUndefined();
    });
  });
});

describe('ruler dates', () => {
  test('every date reads as years, earliest first', () => {
    [...data.reigns, ...data.control].forEach(item => {
      const { startYear, endYear } = parseDateRange(item.dates);
      expect([item.dates, startYear !== null && endYear !== null && startYear <= endYear]).toEqual([item.dates, true]);
    });
  });

  test('a power has one leader at a time', () => {
    // Judges led parts of Israel at the same time, so they may overlap.
    const shared = ['ISRAEL_TRIBES'];
    const clashes = data.powers.filter(power => !shared.includes(power.id)).flatMap(power => {
      const heads = data.reigns.filter(reign => reign.power === power.id && !reign.over)
        .map(reign => ({ who: reign.ruler ?? reign.name, ...yearSpan(reign.dates)! }))
        .sort((a, b) => a.from - b.from);
      // A reign of days or months shares its one year with the next king's first.
      const brief = (span: { from: number; to: number }) => span.to - span.from === 1;
      return heads.slice(1)
        .filter((head, i) => head.from < heads[i].to && !brief(heads[i]))
        .map(head => `${power.id}: ${head.who}`);
    });
    expect(clashes).toEqual([]);
  });

  test('a land is held by one power at a time', () => {
    const lands = Array.from(new Set(data.control.map(entry => entry.land)));
    const clashes = lands.flatMap(land => {
      const spans = data.control.filter(entry => entry.land === land)
        .map(entry => ({ power: entry.power, ...yearSpan(entry.dates)! }))
        .sort((a, b) => a.from - b.from);
      return spans.slice(1).filter((span, i) => span.from < spans[i].to).map(span => `${land}: ${span.power}`);
    });
    expect(clashes).toEqual([]);
  });

  test('every Bible event in a land with a known history finds who held it', () => {
    const gaps = getEvents().filter(event => {
      const span = yearSpan(event.date);
      const held = controlHistory(data, regions, event.location);
      if (!span || span.from > 100 || !held.length) return false;
      // Only years inside the land's recorded history count, not those before or after it.
      if (span.from < held[0].from || span.from >= held[held.length - 1].to) return false;
      return !rulersAt(data, regions, event.location, span.from);
    });
    expect(gaps.map(event => `${event.id} ${event.date} ${event.location}`)).toEqual([]);
  });
});

describe('who ruled', () => {
  const at = (place: string, year: number) => {
    const found = rulersAt(data, regions, place, year);
    return found && { power: found.control.power, who: found.reigns.map(reign => reign.ruler ?? reign.name) };
  };

  test('a place takes the history of the land it lies in', () => {
    expect(placeChain(regions, 'GOLGOTHA')).toEqual(['GOLGOTHA', 'JERUSALEM', 'JUDAH']);
    expect(placeChain(regions, 'JUDEA')).toEqual(['JUDEA', 'JUDAH']);
    expect(controlHistory(data, regions, 'BETHLEHEM')[0].control.power).toBe('CANAANITES');
    const jerusalem = controlHistory(data, regions, 'JERUSALEM');
    expect(jerusalem[0].control.note).toMatch(/Jebus/);
    // The land's own Israelite years before David are left out for the city
    expect(jerusalem.slice(0, 3).map(span => [span.control.power, span.from, span.to])).toEqual([
      ['CANAANITES', -2100, -1003], ['ISRAEL_UNITED', -1003, -930], ['JUDAH_KINGDOM', -930, -586],
    ]);
  });

  test('the crucifixion: Rome, its emperor, its governor and the high priest', () => {
    expect(at('GOLGOTHA', 30)).toEqual({ power: 'ROME', who: ['TIBERIUS', 'PONTIUS_PILATE', 'CAIAPHAS'] });
  });

  test('Galilee in the same years was ruled by Herod Antipas', () => {
    expect(at('CAPERNAUM', 28)).toEqual({ power: 'ROME', who: ['TIBERIUS', 'HEROD_ANTIPAS'] });
  });

  test('a reign ending in a year gives way to the one starting then', () => {
    expect(at('JERUSALEM', -930)?.who).toEqual(['REHOBOAM']);
    expect(at('JERUSALEM', -931)?.who).toEqual(['SOLOMON']);
    expect(at('JERUSALEM', -586)).toEqual({ power: 'BABYLON_EMPIRE', who: ['NEBUCHADNEZZAR', 'GEDALIAH'] });
  });

  test('the night Babylon fell, and the kingdoms before and after', () => {
    expect(at('BABYLON', -540)).toEqual({ power: 'BABYLON_EMPIRE', who: ['Nabonidus', 'BELSHAZZAR'] });
    expect(at('BABYLON', -539)).toEqual({ power: 'PERSIA_EMPIRE', who: ['CYRUS', 'DARIUS_THE_MEDE'] });
    expect(at('SAMARIA', -722)?.power).toBe('ASSYRIA_EMPIRE');
    expect(at('JERUSALEM', -701)).toEqual({ power: 'JUDAH_KINGDOM', who: ['HEZEKIAH'] });
  });

  test('Jerusalem stayed a Canaanite city after the land around it fell', () => {
    expect(at('JERUSALEM', -1200)?.power).toBe('CANAANITES');
    expect(at('BETHLEHEM', -1200)?.power).toBe('ISRAEL_TRIBES');
  });

  test('places with no recorded rulers say nothing', () => {
    expect(at('MOUNT_SINAI', -1446)).toBeNull();
    expect(at('JERUSALEM', 1500)).toBeNull();
  });
});

describe('what the pages show', () => {
  test('years read as people write them', () => {
    expect(yearsBetween(-930, -586)).toBe('930–586 BC');
    expect(yearsBetween(-63, 395)).toBe('63 BC–395 AD');
    expect(yearsBetween(26, 36)).toBe('26–36 AD');
    expect(yearsBetween(-586, -585)).toBe('586 BC');
  });

  test('an event page shows where the place lies and who ruled', () => {
    const place = placeRule('GOLGOTHA', '~30 AD', getEventPeriod('CRUCIFIXION'));
    expect(place.within.map((area: { id: string }) => area.id)).toEqual(['JERUSALEM', 'JUDAH']);
    expect(place.strip).toBeDefined();
    expect(place.rule!.power).toBe('Rome');
    expect(place.rule!.reigns.map((reign: { name: string }) => reign.name)).toEqual(['Tiberius Caesar', 'Pontius Pilate', 'Caiaphas']);
  });

  test('the strip of an era puts overlapping reigns on separate lanes', () => {
    const strip = getRulersView().strip('JUDAH', -4, 60)!;
    expect(strip.rows.map((row: { label: string }) => row.label)).toEqual(['Held by', 'Leader', 'Under them', 'High priest']);
    strip.rows.forEach((row: { lanes: { from: number; to: number }[][] }) => row.lanes.forEach(lane => lane.forEach((segment, i) => {
      expect(segment.from).toBeGreaterThanOrEqual(-4);
      expect(segment.to).toBeLessThanOrEqual(60);
      if (i > 0) expect(segment.from).toBeGreaterThanOrEqual(lane[i - 1].to);
    })));
  });

  test('a person page lists their offices and the rulers over their events', () => {
    const daniel = personRule('DANIEL', getEvents().filter(event => event.participants.includes('DANIEL')));
    expect(daniel.reigned).toEqual([]);
    expect(daniel.under.map((reign: { id?: string }) => reign.id)).toEqual(expect.arrayContaining(['NEBUCHADNEZZAR', 'BELSHAZZAR', 'CYRUS']));
    const pilate = personRule('PONTIUS_PILATE', []);
    expect(pilate.reigned.map((reign: { title: string }) => reign.title)).toEqual(['Governor of Judea']);
  });

  test('an event naming a ruler in their last year comes before the change', () => {
    const feast = getEvents().find(event => event.id === 'WRITING_ON_THE_WALL')!;
    expect(feast.participants).toContain('BELSHAZZAR');
    expect(placeRule(feast.location, feast.date, null, feast.participants).rule?.power).toBe('Babylon');
    expect(placeRule(feast.location, feast.date).rule?.power).toBe('Persia');
  });

  test('a place page lists where it lies, what lies in it and who held it', () => {
    const jerusalem = regionRule('JERUSALEM');
    expect(jerusalem.within.map((area: { id: string }) => area.id)).toEqual(['JUDAH']);
    expect(jerusalem.contains.map((area: { id: string }) => area.id)).toContain('GOLGOTHA');
    expect(jerusalem.held[0].powerId).toBe('CANAANITES');
    expect(jerusalem.from).toBeUndefined();
    expect(regionRule('BETHLEHEM').from?.id).toBe('JUDAH');
  });
});
