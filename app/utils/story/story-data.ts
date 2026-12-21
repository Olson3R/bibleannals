import type { BiblicalEvent, BiblicalPerson, BiblicalRegion } from '../../types/biblical';
import { formatReference, getBookName } from '../bible-links';
import { getBibleUrl } from '../bible-urls';
import type { ScripturePassage } from '../data-loader';
import { formatLocationId } from '../location-names';
import { STORY_CHAPTERS } from './chapters';
import { EVENT_PLACES, STORY_PLACES } from './places';

export interface StoryReference { label: string; url: string }
export interface StoryEvent {
  id: string;
  name: string;
  date: string;
  /** Why the event has this date, where the timeline records a reason. */
  reason?: string;
  /** Worked out from a passage or known from history, rather than an estimate. */
  sure: boolean;
  chapter: number;
  text: string;
  refs: StoryReference[];
  place: string;
  who: string[];
  quote?: { text: string; ref: string };
  /** Position in the Bible, for the "By book" view. Missing for later church history. */
  book?: { name: string; order: number };
}
export interface StoryEra { slug: string; name: string; dateRange: string }
export interface StoryData {
  events: StoryEvent[];
  people: Record<string, string>;
  places: Record<string, string>;
}

const BOOK_ORDER = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN '
  + 'HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split(' ');

/** First and last verse of a stored reference, as chapter * 1000 + verse. */
export function parseReference(reference: string): { book: string; from: number; to: number } | null {
  const match = reference.match(/^(\w{3})\.(\d+)\.(\d+)(?:-(\d+)(?:\.(\d+))?)?/);
  if (!match || !getBookName(match[1])) return null;
  const [, book, chapter, verse, end, endVerse] = match;
  const from = Number(chapter) * 1000 + Number(verse);
  const to = !end ? from : endVerse ? Number(end) * 1000 + Number(endVerse) : Number(chapter) * 1000 + Number(end);
  return { book, from, to };
}

/** People in the data without a record, whose id does not read well as a name. */
const NAMES: Record<string, string> = { GOD_FATHER: 'God', NATHAN_PROPHET: 'Nathan', JEROBOAM_I: 'Jeroboam', MARY_OF_BETHANY: 'Mary of Bethany', JOHN: 'John' };

const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

export function buildStory({ events, persons, regions, passages }: {
  events: BiblicalEvent[]; persons: BiblicalPerson[]; regions: BiblicalRegion[]; passages: ScripturePassage[];
}): StoryData {
  const byId = new Map(events.map(event => [event.id, event]));
  const personNames = new Map(persons.map(person => [person.id, person.name]));
  const regionNames = new Map(regions.map(region => [region.id, region.name]));
  const people: StoryData['people'] = {};
  const places: StoryData['places'] = {};

  const story = STORY_CHAPTERS.flatMap(({ events: ids }, chapter) => ids.flatMap((id): StoryEvent[] => {
    const event = byId.get(id);
    if (!event) return [];
    const place = EVENT_PLACES[id] ?? event.location;
    places[place] = STORY_PLACES[place]?.name ?? regionNames.get(place) ?? formatLocationId(place);
    event.participants.forEach(who => { people[who] = NAMES[who] ?? personNames.get(who) ?? formatLocationId(who); });
    const first = event.references.map(parseReference).find(Boolean);
    const reason = event.date_source?.replace(' - ', ': ');
    return [{
      id, chapter, place,
      name: event.name.replace(' - ', ': '),
      date: event.date.replace('~', '').replace('-', '–'),
      reason,
      sure: !event.date.startsWith('~') || Boolean(reason && /\d+:\d+/.test(reason) && !reason.startsWith('Estimate')),
      text: sentence(event.description),
      refs: event.references.map(reference => ({ label: formatReference(reference), url: parseReference(reference) ? getBibleUrl(reference) : '' })),
      who: event.participants,
      book: first ? { name: `${getBookName(first.book)} ${Math.floor(first.from / 1000)}`, order: BOOK_ORDER.indexOf(first.book) * 1e6 + first.from } : undefined,
    }];
  }));

  // Each verse goes to the event whose passage fits it most closely.
  const spans = story.flatMap(event => (byId.get(event.id)?.references ?? []).flatMap(reference => {
    const span = parseReference(reference);
    return span ? [{ event, ...span }] : [];
  }));
  for (const passage of passages) {
    const verse = parseReference(passage.reference);
    if (!verse) continue;
    const [closest] = spans
      .filter(span => span.book === verse.book && span.from <= verse.from && verse.to <= span.to)
      .sort((a, b) => (a.to - a.from) - (b.to - b.from));
    if (closest && !closest.event.quote) closest.event.quote = { text: passage.text, ref: formatReference(passage.reference) };
  }

  return { events: story, people, places };
}
