import { describe, test, expect } from '@jest/globals';
import { getEvents, getPersons, getRegions, getRulersData } from '../../app/utils/data-loader';
import { controlHistory, placeChain, rulersAt, yearSpan } from '../../app/utils/rulers';
import { parseDateRange } from '../../app/utils/date-parsing';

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
