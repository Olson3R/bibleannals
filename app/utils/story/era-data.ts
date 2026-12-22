// What the era pages show: the story's own events for the era, with its people, places and rulers.
// Built at build time from the same data as the story, so the two always agree.

import type { TimelinePeriod } from '../../types/biblical';
import { getEvents, getPassages, getPersons, getRegions, getRulersData, getTimelinePeriods } from '../data-loader';
import { parseDateRange } from '../date-parsing';
import { yearSpan } from '../rulers';
import { getRulersView } from '../rulers-server';
import { showYears, type PlaceLink, type RulerStrip } from '../rulers-view';
import { STORY_CHAPTERS } from './chapters';
import { buildStory, type StoryData, type StoryEvent } from './story-data';

let story: StoryData | null = null;
/** The whole story, built once per build. */
export function getStory(): StoryData {
  if (!story) {
    const eras = getTimelinePeriods().map(({ slug, name, dateRange }) => ({ slug, name, dateRange }));
    story = buildStory({ events: getEvents(), persons: getPersons(), regions: getRegions(), passages: getPassages(), rulers: getRulersData(), eras });
  }
  return story;
}

export const eraOf = (event: StoryEvent) => STORY_CHAPTERS[event.chapter].era;

/** The era most of the events fall in, the earliest on a tie. */
export function mainEra(events: StoryEvent[]): string | undefined {
  const counts = new Map<string, number>();
  events.forEach(event => counts.set(eraOf(event), (counts.get(eraOf(event)) ?? 0) + 1));
  return Array.from(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
}

export interface EraPerson {
  id: string;
  name: string;
  /** Birth and death, where the data gives them. */
  lived?: string;
  born?: number;
  died?: number;
  /** Offices held during the era. */
  offices: string[];
  /** Events of the era they take part in, in story order. */
  events: { id: string; name: string }[];
}

export interface EraPlace {
  id: string;
  name: string;
  within: PlaceLink[];
  /** Whether the place has a page of its own. */
  page: boolean;
  /** The powers that held it during the era, oldest first. */
  heldBy: string[];
  events: { id: string; name: string; date: string }[];
}

export interface Era {
  period: TimelinePeriod;
  from: number;
  to: number;
  previous?: TimelinePeriod;
  next?: TimelinePeriod;
  /** The era's events in story order, under the story's chapter titles. */
  chapters: { title: string; events: StoryEvent[] }[];
  events: StoryEvent[];
  people: EraPerson[];
  places: EraPlace[];
  /** Who ruled the land where most of the era's events happen. */
  strip?: RulerStrip;
  stripLand?: string;
}

const byEra = new Map<string, Era>();

export function getEra(slug: string): Era | undefined {
  if (byEra.has(slug)) return byEra.get(slug);
  const periods = getTimelinePeriods();
  const index = periods.findIndex(period => period.slug === slug);
  if (index < 0) return undefined;
  const period = periods[index];
  const { startYear, endYear } = parseDateRange(period.dateRange);
  const from = startYear ?? 0;
  const to = endYear ?? from + 1;
  const data = getStory();
  const events = data.events.filter(event => eraOf(event) === slug);

  const chapters = STORY_CHAPTERS
    .map((chapter, i) => ({ title: chapter.title, events: events.filter(event => event.chapter === i) }))
    .filter(chapter => chapter.events.length > 0);

  const rulers = getRulersView();
  const rulersData = getRulersData();
  const persons = new Map(getPersons().map(person => [person.id, person]));
  const regions = new Map(getRegions().map(region => [region.id, region]));

  // People in the order they first appear, God left out as present throughout.
  const people = new Map<string, EraPerson>();
  events.forEach(event => event.who.forEach(id => {
    if (id === 'GOD_FATHER') return;
    if (!people.has(id)) {
      const person = persons.get(id);
      const born = person?.birth_date ? yearSpan(person.birth_date)?.from : undefined;
      const died = person?.death_date ? yearSpan(person.death_date)?.from : undefined;
      const offices = rulersData.reigns.filter(reign => {
        const span = yearSpan(reign.dates);
        return reign.ruler === id && span && span.from < to && from < span.to;
      }).map(reign => `${reign.title}, ${showYears(reign.dates)}`);
      people.set(id, {
        id, name: data.people[id], offices, events: [], born, died,
        lived: person?.birth_date || person?.death_date
          ? `${person.birth_date ? showYears(person.birth_date) : '?'} – ${person.death_date ? showYears(person.death_date) : '?'}` : undefined,
      });
    }
    people.get(id)!.events.push({ id: event.id, name: event.name });
  }));

  // Two people with one name, such as the apostles James, are told apart by their record's id.
  const named = new Map<string, number>();
  people.forEach(person => named.set(person.name, (named.get(person.name) ?? 0) + 1));
  people.forEach(person => {
    if (named.get(person.name)! > 1) person.name = tellApart(person.name, person.id);
  });

  const places = new Map<string, EraPlace>();
  events.forEach(event => {
    if (!places.has(event.place)) {
      const held = rulers.heldBy(event.place).filter(span => span.from < to && from < span.to).map(span => span.power);
      places.set(event.place, {
        id: event.place,
        name: data.places[event.place],
        page: regions.has(event.place),
        within: event.within ?? [],
        heldBy: held.filter((power, i) => power !== held[i - 1]),
        events: [],
      });
    }
    places.get(event.place)!.events.push({ id: event.id, name: event.name, date: event.date });
  });

  // The land most of the era's events fall in gives the era its rulers strip.
  const lands = new Map<string, number>();
  events.forEach(event => {
    const land = regions.has(event.place) ? rulers.historyOf(event.place) : undefined;
    if (land) lands.set(land, (lands.get(land) ?? 0) + 1);
  });
  const [stripLand] = Array.from(lands).sort((a, b) => b[1] - a[1])[0] ?? [];

  const era: Era = {
    period, from, to,
    previous: periods[index - 1],
    next: periods[index + 1],
    chapters, events,
    people: Array.from(people.values()),
    places: Array.from(places.values()).sort((a, b) => b.events.length - a.events.length || a.name.localeCompare(b.name)),
    strip: stripLand ? rulers.strip(stripLand, from, to) : undefined,
    stripLand: stripLand && regions.get(stripLand)?.name,
  };
  byEra.set(slug, era);
  return era;
}

const SMALL = new Set(['of', 'the', 'son', 'daughter', 'father', 'mother', 'brother', 'wife', 'husband', 'king', 'prophet', 'in']);

/** "James" and JAMES_SON_OF_ZEBEDEE as "James, son of Zebedee". */
function tellApart(name: string, id: string): string {
  const rest = id.split('_').slice(1);
  if (!rest.length) return name;
  return `${name}, ${rest.map(word => (SMALL.has(word.toLowerCase()) ? word.toLowerCase() : word[0] + word.slice(1).toLowerCase())).join(' ')}`;
}
