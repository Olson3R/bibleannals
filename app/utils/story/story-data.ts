import type { BiblicalEvent, BiblicalPerson, BiblicalRegion, RulersData } from '../../types/biblical';
import { parseDateRange } from '../date-parsing';
import { yearSpan } from '../rulers';
import { RulersView, type PlaceLink, type RuleView, type RulerStrip } from '../rulers-view';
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
  /** The areas the place lies in, nearest first. */
  within?: PlaceLink[];
  /** Who held the place and ruled it then: an index into the story's rules. */
  rule?: number;
  /** Key of the rulers strip for this event's place and era. */
  strip?: string;
  /** The first year the event covers. BC years are negative. */
  year?: number;
}
export interface StoryEra { slug: string; name: string; dateRange: string }
export interface NearbyPlace { id: string; name: string; miles: number; events: number }
export interface StoryData {
  events: StoryEvent[];
  people: Record<string, string>;
  places: Record<string, string>;
  /** Who ruled, shared by the events it is the same for. */
  rules: RuleView[];
  /** Rulers of each place across each era, by the key each event carries. */
  strips: Record<string, RulerStrip>;
  /** Places near each place in the story, nearest first. */
  nearby: Record<string, NearbyPlace[]>;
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

export function buildStory({ events, persons, regions, passages, rulers, eras = [] }: {
  events: BiblicalEvent[]; persons: BiblicalPerson[]; regions: BiblicalRegion[]; passages: ScripturePassage[];
  rulers?: RulersData; eras?: StoryEra[];
}): StoryData {
  const view = rulers && new RulersView(rulers, regions, persons);
  const regionIds = new Set(regions.map(region => region.id));
  const rules: RuleView[] = [];
  const ruleIndex = new Map<string, number>();
  const strips: StoryData['strips'] = {};
  const byId = new Map(events.map(event => [event.id, event]));
  const personNames = new Map(persons.map(person => [person.id, person.name]));
  const regionNames = new Map(regions.map(region => [region.id, region.name]));
  const people: StoryData['people'] = {};
  const places: StoryData['places'] = {};

  /** Where the place lies, who ruled it in the event's year, and the strip for its era. */
  const ruledThen = (event: BiblicalEvent, chapter: number): Partial<StoryEvent> => {
    if (!view || !regionIds.has(event.location)) return {};
    const year = yearSpan(event.date)?.from;
    const within = view.within(event.location);
    const out: Partial<StoryEvent> = { within: within.length ? within : undefined, year };
    if (year === undefined) return out;
    const rule = view.ruledAt(event.location, year, event.participants);
    if (rule) {
      const key = JSON.stringify(rule);
      if (!ruleIndex.has(key)) ruleIndex.set(key, rules.push(rule) - 1);
      out.rule = ruleIndex.get(key);
    }
    const land = view.historyOf(event.location);
    const era = eras.find(({ slug }) => slug === STORY_CHAPTERS[chapter].era);
    const range = era && parseDateRange(era.dateRange);
    if (land && range?.startYear != null && range.endYear != null) {
      const key = `${land}|${era!.slug}`;
      if (!(key in strips)) {
        const strip = view.strip(land, range.startYear, range.endYear);
        if (strip) strips[key] = strip;
      }
      if (strips[key]) out.strip = key;
    }
    return out;
  };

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
      ...(view ? ruledThen(event, chapter) : {}),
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

  // Places within a few miles of each other, with how many events happen there.
  const counts = new Map<string, number>();
  story.forEach(event => counts.set(event.place, (counts.get(event.place) ?? 0) + 1));
  const nearby: StoryData['nearby'] = {};
  Array.from(counts.keys()).forEach(place => {
    const here = STORY_PLACES[place];
    const lat = here?.lat;
    if (lat === undefined) return;
    // The areas a place lies in are shown already, and wide areas are not "nearby".
    const inside = new Set(story.find(event => event.place === place)?.within?.map(area => area.id));
    const close = Array.from(counts.keys()).flatMap(other => {
      const there = STORY_PLACES[other];
      if (other === place || inside.has(other) || there?.note === 'Approximate area' || there?.note?.startsWith('Shown at')) return [];
      if (there?.lat === undefined || (there.lat === lat && there.lon === here.lon)) return [];
      const miles = milesBetween(lat, here.lon!, there.lat, there.lon!);
      return miles <= 6 ? [{ id: other, name: places[other], miles, events: counts.get(other)! }] : [];
    }).sort((a, b) => a.miles - b.miles).slice(0, 4);
    if (close.length) nearby[place] = close;
  });

  return { events: story, people, places, rules, strips, nearby };
}

function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2
    + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return Math.round(2 * 3959 * Math.asin(Math.sqrt(a)) * 10) / 10;
}
