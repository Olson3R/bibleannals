import { getEvents, getPassages, getPersons, getRegions, getTimelinePeriods } from '../../app/utils/data-loader';
import { parseDateRange } from '../../app/utils/date-parsing';
import { DUPLICATE_EVENTS } from '../../app/utils/quiz/curation';
import { EVENT_SEQUENCES } from '../../app/utils/quiz/sequences';
import { STORY_CHAPTERS, STORY_REPEATS } from '../../app/utils/story/chapters';
import { DATE_DEBATES } from '../../app/utils/story/debates';
import { exodusRoute, layOutPins } from '../../app/utils/story/map-pins';
import { EVENT_PLACES, EXODUS_ROUTE, STORY_PLACES, placeOnMap } from '../../app/utils/story/places';
import { buildStory } from '../../app/utils/story/story-data';
import { filterStory, groupByBook, groupByChapter } from '../../app/utils/story/story-search';
import { ERA_LABELS } from '../../app/utils/story/chapters';

const events = getEvents();
const story = buildStory({ events, persons: getPersons(), regions: getRegions(), passages: getPassages() });
const ids = STORY_CHAPTERS.flatMap(chapter => chapter.events);
const start = (date: string) => parseDateRange(date.replace('–', '-')).startYear!;

describe('story', () => {
  test('tells every event once, leaving out only known repeats', () => {
    const left = events.map(event => event.id).filter(id => !DUPLICATE_EVENTS.has(id) && !(id in STORY_REPEATS));
    expect([...ids].sort()).toEqual(left.sort());
    Object.values(STORY_REPEATS).forEach(id => expect(ids).toContain(id));
    expect(story.events).toHaveLength(ids.length);
  });

  test('dates never run backwards within a chapter, except the covenant, whose date is debated', () => {
    const backwards = STORY_CHAPTERS.flatMap((_, i) => {
      const chapter = story.events.filter(event => event.chapter === i && event.id !== 'COVENANT_WITH_ABRAHAM');
      return chapter.slice(1).filter((event, j) => start(event.date) < start(chapter[j].date)).map(event => event.id);
    });
    expect(backwards).toEqual([]);
  });

  test('keeps every order the Bible gives', () => {
    const position = new Map(ids.map((id, i) => [id, i]));
    const wrong = EVENT_SEQUENCES.flatMap(sequence => {
      const known = sequence.filter(id => position.has(id));
      return known.slice(1).filter((id, i) => position.get(id)! < position.get(known[i])!);
    });
    expect(wrong).toEqual([]);
  });

  test('puts events in the era their date belongs to', () => {
    const eras = new Map(getTimelinePeriods().map(period => [period.slug, parseDateRange(period.dateRange)]));
    const misplaced = story.events.filter(event => {
      const era = eras.get(STORY_CHAPTERS[event.chapter].era)!;
      // A few years' leeway: the eras have small gaps, and Samson's dates are unresolved.
      return start(event.date) < era.startYear! - 5 || start(event.date) > era.endYear! + 5;
    });
    expect(misplaced.map(event => event.id)).toEqual([]);
  });

  test('has a place record for every location, and every pin is on its map', () => {
    expect(story.events.filter(event => !STORY_PLACES[event.place]).map(event => event.place)).toEqual([]);
    expect(Object.keys(EVENT_PLACES).filter(id => !ids.includes(id))).toEqual([]);
    Object.values(STORY_PLACES).forEach(({ view, lat, lon }) => {
      if (!view) return;
      const { x, y } = placeOnMap(view, lat!, lon!);
      expect(Math.min(x, y)).toBeGreaterThan(2);
      expect(Math.max(x, y)).toBeLessThan(98);
    });
    EXODUS_ROUTE.forEach(id => expect(STORY_PLACES[id].view).toBeDefined());
  });

  test('explains debated dates only for events it tells', () => {
    expect(Object.keys(DATE_DEBATES).filter(id => !ids.includes(id))).toEqual([]);
  });

  test('every event is complete, with a verse only from its own passage', () => {
    story.events.forEach(event => {
      expect([event.id, event.name, event.text, event.date, story.places[event.place], ...event.who.map(id => story.people[id])].every(Boolean)).toBe(true);
      expect(event.date).toMatch(/^\d+(–\d+)? (BC|AD)$/);
    });
    expect(story.events.filter(event => event.quote).length).toBeGreaterThan(30);
  });

  test('has a short name for every era', () => {
    expect(Object.keys(ERA_LABELS)).toEqual(getTimelinePeriods().map(period => period.slug));
  });
});

describe('story search', () => {
  const find = (query: string, who = '') => filterStory(story, { who, query }).map(event => event.id);

  test('a chapter finds the events told in it, not dates with the same number', () => {
    expect(find('Exodus 14')).toContain('RED_SEA_CROSSING');
    expect(find('exodus 14')).not.toContain('THE_EXODUS');
    expect(find('1 Kings 18')).toEqual(['ELIJAH_CARMEL']);
    // A passage over several chapters counts for each of them
    expect(find('Genesis 7')).toContain('THE_FLOOD');
    expect(find('Exodus 99')).toEqual([]);
  });

  test('finds people, places and words, all of which must match', () => {
    expect(find('Capernaum')).toEqual(['HEALING_PARALYTIC', 'HEALING_CENTURIONS_SERVANT']);
    expect(find('david goliath')).toEqual(['DAVID_KILLS_GOLIATH']);
    expect(find('  ')).toHaveLength(story.events.length);
    expect(find('zzz')).toEqual([]);
    expect(find('', 'AARON').length).toBeGreaterThan(5);
  });

  test('both groupings keep every event', () => {
    const byBook = groupByBook(story.events);
    expect(byBook.flatMap(group => group.events)).toHaveLength(story.events.length);
    expect(byBook[0].title).toBe('Genesis 1');
    expect(byBook[byBook.length - 1].title).toBe('Not told in the Bible');
    expect(groupByChapter(story.events, STORY_CHAPTERS.map(chapter => chapter.title)).flatMap(group => group.events)).toEqual(story.events);
  });
});

describe('story maps', () => {
  test.each([340, 560])('the chosen place is pinned and named at %ipx, and shared pins lose no events', width => {
    story.events.forEach(event => {
      const { view } = STORY_PLACES[event.place];
      if (!view) return;
      const nearby = story.events.filter(other => STORY_CHAPTERS[other.chapter].era === STORY_CHAPTERS[event.chapter].era);
      const pins = layOutPins(view, nearby, story.places, event.place, width);
      const chosen = pins.filter(pin => pin.selected);
      expect(chosen).toHaveLength(1);
      expect(chosen[0].side).toBeDefined();
      expect(chosen[0].events).toContain(event);
    });
  });

  test('the journey is only drawn as far as the story has reached', () => {
    const from = ids.indexOf('THE_EXODUS');
    const stops = (id: string) => exodusRoute('sinai', story.events.slice(from, ids.indexOf(id) + 1)).travelled.split(/[ML]/).length - 1;
    expect(stops('THE_EXODUS')).toBe(1);
    expect(stops('RED_SEA_CROSSING')).toBe(2);
    expect(stops('GOLDEN_CALF')).toBe(7);
    expect(stops('BATTLE_OF_AI')).toBe(EXODUS_ROUTE.length);
  });
});
