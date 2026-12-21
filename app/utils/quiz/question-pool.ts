// Builds every quiz question from the timeline data. Runs at build time; the browser
// only receives the finished pool.

import type { BiblicalEvent, BiblicalPerson, BiblicalRegion, TimelinePeriod } from '../../types/biblical';
import { parseDateRange } from '../date-parsing';
import { formatReference, getBookName } from '../bible-links';
import {
  AMBIGUOUS_NAMES, BOOK_GROUPS, BROAD_REGIONS, CAMEO_APPEARANCES, DUPLICATE_EVENTS, OVERLAPPING_PLACES, PARALLEL_BOOKS, PERSON_ALIASES,
  PLACE_ALIASES, UNRELIABLE_DATES, UNRELIABLE_PARENTS, UNRELIABLE_PLACES, UNRELIABLE_SPOUSES,
} from './curation';
import { QUIZ_BLANK } from './types';
import type { ScripturePassage } from '../data-loader';
import { QUIZ_PLACES } from './map-places';
import { MIN_PIN_GAP, projectPlace } from './map-projection';
import type { QuizQuestion } from './types';

export interface QuizSourceData {
  events: BiblicalEvent[];
  persons: BiblicalPerson[];
  regions: BiblicalRegion[];
  periods: TimelinePeriod[];
  passages: ScripturePassage[];
}

const DISTRACTOR_POOL = 8;
const MIN_DISTRACTORS = 3;
/** Events closer together than this are too uncertain to put in order. */
const MIN_ORDER_GAP = 15;
const MAX_ORDER_GAP = 400;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wholeWord = (text: string, flags: string) =>
  new RegExp(`(?<![\\p{L}])${escapeRegExp(text)}(?![\\p{L}])`, `u${flags}`);
const mentionPatterns = new Map<string, RegExp>();
const mentions = (text: string, name: string) => {
  let pattern = mentionPatterns.get(name);
  if (!pattern) mentionPatterns.set(name, (pattern = wholeWord(name, 'i')));
  return pattern.test(text);
};
/** Words too generic to stand in for a full name. */
const GENERIC_WORDS = new Set(['Mount', 'Mountains', 'Land', 'River', 'Valley', 'Plains', 'King', 'Wife', 'Garden', 'Great', 'Road', 'Minor']);
const nameTokens = (name: string) =>
  name.split(/[\s-]+/).filter(word => word.length >= 4 && !GENERIC_WORDS.has(word));

/** Eras whose range contains the whole of the given date. */
function erasForDate(date: string, periods: TimelinePeriod[]): TimelinePeriod[] {
  const { startYear, endYear } = parseDateRange(date);
  if (startYear === null || endYear === null) return [];
  return periods.filter(period => {
    const range = parseDateRange(period.dateRange);
    return startYear >= range.startYear! && endYear <= range.endYear!;
  });
}

/** Maps each person to the eras they lived in, from dates and events, else from close family. */
function buildPersonEras({ events, persons, periods }: QuizSourceData): Map<string, Set<string>> {
  const eras = new Map<string, Set<string>>(persons.map(person => [person.id, new Set<string>()]));
  for (const person of persons) {
    for (const date of [person.birth_date, person.death_date]) {
      if (date) erasForDate(date, periods).forEach(era => eras.get(person.id)!.add(era.slug));
    }
  }
  for (const event of events) {
    const slugs = erasForDate(event.date, periods).map(era => era.slug);
    event.participants
      .filter(id => !CAMEO_APPEARANCES[event.id]?.includes(id))
      .forEach(id => slugs.forEach(slug => eras.get(id)?.add(slug)));
  }

  const relatives = new Map<string, Set<string>>(persons.map(person => [person.id, new Set<string>()]));
  for (const person of persons) {
    for (const relative of [...(person.parents ?? []), ...(person.spouses ?? [])]) {
      relatives.get(person.id)?.add(relative);
      relatives.get(relative)?.add(person.id);
    }
  }
  // Two steps reach genealogy entries without spreading an era across centuries.
  for (let step = 0; step < 2; step++) {
    const inherited: [string, string[]][] = [];
    eras.forEach((own, id) => {
      if (own.size > 0) return;
      const found = Array.from(relatives.get(id)!).flatMap(relative => Array.from(eras.get(relative) ?? []));
      if (found.length > 0) inherited.push([id, found]);
    });
    inherited.forEach(([id, slugs]) => slugs.forEach(slug => eras.get(id)!.add(slug)));
  }
  return eras;
}

function describeEvent(event: BiblicalEvent): string {
  return `${event.name} (${event.date}): ${event.description}.`;
}

function firstBibleReference(references: string[] | undefined): string | undefined {
  return references?.find(reference => getBookName(reference.split('.')[0]));
}

export function buildQuestionPool(data: QuizSourceData): QuizQuestion[] {
  const { persons, regions, periods } = data;
  const events = data.events.filter(event => !DUPLICATE_EVENTS.has(event.id));
  const people = persons.filter(person => person.id !== 'GOD_FATHER');
  const personById = new Map(persons.map(person => [person.id, person]));
  const personEras = buildPersonEras(data);

  const count = <T,>(values: T[]) => {
    const counts = new Map<T, number>();
    values.forEach(value => counts.set(value, (counts.get(value) ?? 0) + 1));
    return counts;
  };
  const appearances = count(data.events.flatMap(event => event.participants));
  const nameCounts = count(persons.map(person => person.name));
  const personTokenCounts = count(persons.flatMap(person => nameTokens(person.name)));
  const placeTokenCounts = count(regions.flatMap(region => nameTokens(region.name)));

  const uniqueTokens = (name: string, counts: Map<string, number>) =>
    nameTokens(name).filter(token => token !== name && counts.get(token) === 1);
  const acceptedNames = (person: BiblicalPerson) => [
    ...(person.names ?? []).map(alias => alias.name),
    ...(PERSON_ALIASES[person.id] ?? []),
    ...uniqueTokens(person.name, personTokenCounts),
  ];
  const gender = (person: BiblicalPerson) => person.gender ?? 'male';

  /** Same gender, same era first, then the best known. Names must be distinct. */
  const personDistractors = (answer: BiblicalPerson, excluded: (person: BiblicalPerson) => boolean): string[] => {
    const answerEras = personEras.get(answer.id)!;
    const rank = (person: BiblicalPerson) =>
      (Array.from(personEras.get(person.id)!).some(era => answerEras.has(era)) ? 1000 : 0) + (appearances.get(person.id) ?? 0);
    const names = people
      .filter(person => person.name !== answer.name && gender(person) === gender(answer) && !excluded(person) && person.id !== 'NOAH_WIFE')
      .sort((a, b) => rank(b) - rank(a))
      .map(person => person.name);
    return Array.from(new Set(names)).slice(0, DISTRACTOR_POOL);
  };

  const questions: QuizQuestion[] = [];
  const add = (question: QuizQuestion) => {
    if (question.distractors.length >= MIN_DISTRACTORS) questions.push(question);
  };

  // People: a described event with one participant's name blanked out
  for (const event of events) {
    const eras = erasForDate(event.date, periods).map(era => era.slug);
    const candidates = people.filter(person =>
      mentions(event.description, person.name) &&
      // Full names such as "Martin Luther" are unambiguous even when not listed as participants.
      (event.participants.includes(person.id) ||
        (person.name.includes(' ') && !event.participants.some(id => personById.get(id)?.name === person.name)))
    );
    for (const person of candidates) {
      const context = event.description.replace(wholeWord(person.name, 'g'), QUIZ_BLANK);
      const hints = [person.name, ...acceptedNames(person)];
      if (hints.some(hint => mentions(context, hint))) continue;
      add({
        id: `who:${event.id}:${person.id}`,
        sourceId: event.id,
        topic: 'people',
        eras,
        prompt: 'Who is missing from this description?',
        context,
        answer: person.name,
        accept: acceptedNames(person),
        distractors: personDistractors(person, other =>
          event.participants.includes(other.id) || mentions(event.description, other.name)),
        allowText: true,
        explanation: describeEvent(event),
        link: `/events/${event.id}/`,
        reference: firstBibleReference(event.references),
      });
    }
  }

  // People: other names, skipping any that point to someone else as well ("Saul", "Levi")
  for (const person of people.filter(candidate => candidate.id !== 'JESUS')) {
    for (const alias of person.names ?? []) {
      const shared = alias.name.split(' ').some(word =>
        persons.some(other => other.id !== person.id && mentions(other.name, word)));
      if (shared || mentions(person.name, alias.name)) continue;
      add({
        id: `alias:${person.id}:${alias.name}`,
        sourceId: `alias:${person.id}`,
        topic: 'people',
        eras: Array.from(personEras.get(person.id)!),
        prompt: `Who was also called “${alias.name}”?`,
        answer: person.name,
        accept: [...(PERSON_ALIASES[person.id] ?? []), ...uniqueTokens(person.name, personTokenCounts)],
        distractors: personDistractors(person, other => Boolean(other.names?.some(name => name.name === alias.name))),
        allowText: true,
        explanation: `${person.name} was also called ${alias.name}.`,
        link: `/people/${person.id}/`,
        reference: alias.reference,
      });
    }
  }

  // Family: skips names shared by several people, where "the father of Joseph" is ambiguous
  const isUnnamed = (person: BiblicalPerson) => person.id === 'NOAH_WIFE';
  for (const person of people) {
    if (nameCounts.get(person.name)! > 1 || AMBIGUOUS_NAMES.has(person.id) || isUnnamed(person)) continue;
    const eras = Array.from(personEras.get(person.id)!);
    const relations: { label: string; relative: BiblicalPerson }[] = [];
    if (!UNRELIABLE_PARENTS.has(person.id)) {
      for (const parent of person.parents ?? []) {
        const relative = personById.get(parent);
        if (relative) relations.push({ label: gender(relative) === 'female' ? 'mother' : 'father', relative });
      }
    }
    if (person.spouses?.length === 1 && !UNRELIABLE_SPOUSES.has(person.id)) {
      const relative = personById.get(person.spouses[0]);
      if (relative) relations.push({ label: gender(relative) === 'female' ? 'wife' : 'husband', relative });
    }
    for (const { label, relative } of relations) {
      if (isUnnamed(relative)) continue;
      add({
        id: `${label}:${person.id}:${relative.id}`,
        sourceId: `${label}:${person.id}`,
        topic: 'family',
        eras,
        prompt: `Who was the ${label} of ${person.name}?`,
        answer: relative.name,
        accept: acceptedNames(relative),
        distractors: personDistractors(relative, other =>
          other.id === person.id || Boolean(person.spouses?.includes(other.id)) || other.id === 'JESUS' || Boolean(person.parents?.includes(other.id))),
        allowText: true,
        explanation: `${relative.name} was the ${label} of ${person.name}.`,
        link: `/people/${person.id}/`,
        reference: firstBibleReference(person.references),
      });
    }
  }

  // Places
  const regionById = new Map(regions.map(region => [region.id, region]));
  const eventRegions = count(data.events.map(event => event.location));
  const regionEras = new Map<string, Set<string>>();
  for (const event of data.events) {
    const slugs = regionEras.get(event.location) ?? new Set<string>();
    erasForDate(event.date, periods).forEach(era => slugs.add(era.slug));
    regionEras.set(event.location, slugs);
  }
  for (const event of events) {
    const region = regionById.get(event.location);
    if (!region || BROAD_REGIONS.has(region.id) || UNRELIABLE_PLACES.has(event.id)) continue;
    const aliases = [...(PLACE_ALIASES[region.id] ?? []), ...uniqueTokens(region.name, placeTokenCounts)];
    const context = event.description.replace(wholeWord(region.name, 'g'), QUIZ_BLANK);
    if ([region.name, ...aliases, ...nameTokens(region.name)].some(name => mentions(context, name))) continue;
    const eras = erasForDate(event.date, periods).map(era => era.slug);
    const overlapping = OVERLAPPING_PLACES.filter(group => group.includes(region.id)).flat();
    const rank = (id: string) =>
      (eras.some(era => regionEras.get(id)?.has(era)) ? 1000 : 0) + (eventRegions.get(id) ?? 0);
    add({
      id: `where:${event.id}`,
      sourceId: event.id,
      topic: 'places',
      eras,
      prompt: context.includes(QUIZ_BLANK) ? 'Which place is missing from this description?' : 'Where did this happen?',
      context,
      answer: region.name,
      accept: aliases,
      distractors: regions
        .filter(other => other.id !== region.id && !BROAD_REGIONS.has(other.id) && !overlapping.includes(other.id) && !mentions(event.description, other.name))
        .sort((a, b) => rank(b.id) - rank(a.id))
        .slice(0, DISTRACTOR_POOL)
        .map(other => other.name),
      allowText: true,
      explanation: `${describeEvent(event)} Location: ${region.name}.`,
      link: `/events/${event.id}/`,
      reference: firstBibleReference(event.references),
    });
  }

  // Timeline: which era, and which came first
  const datedEvents = events.filter(event => !UNRELIABLE_DATES.has(event.id));
  for (const event of datedEvents) {
    const eras = erasForDate(event.date, periods);
    // Dates on a boundary belong to two eras, so there is no single right answer.
    if (eras.length !== 1) continue;
    const [era] = eras;
    if (nameTokens(era.name).some(word => mentions(event.name, word))) continue;
    const position = periods.indexOf(era);
    add({
      id: `era:${event.id}`,
      sourceId: event.id,
      topic: 'timeline',
      eras: [era.slug],
      prompt: `In which era did this take place: ${event.name}?`,
      context: event.description,
      answer: era.name,
      accept: [],
      distractors: periods
        .filter(other => other !== era)
        .sort((a, b) => Math.abs(periods.indexOf(a) - position) - Math.abs(periods.indexOf(b) - position))
        .slice(0, 5)
        .map(other => other.name),
      allowText: false,
      explanation: `${event.name} is dated ${event.date}, in the ${era.name} (${era.dateRange}).`,
      link: `/periods/${era.slug}/`,
      reference: firstBibleReference(event.references),
    });
  }

  const singleYearEvents = datedEvents
    .map(event => ({ event, ...parseDateRange(event.date) }))
    .filter(({ startYear, endYear }) => startYear !== null && startYear === endYear);
  singleYearEvents.forEach(({ event, startYear }, index) => {
    const later = singleYearEvents.filter(other =>
      other.startYear! - startYear! >= MIN_ORDER_GAP && other.startYear! - startYear! <= MAX_ORDER_GAP);
    // Step through the candidates so each question draws on different events.
    const step = Math.max(1, Math.floor(later.length / DISTRACTOR_POOL));
    const picked = later.filter((_, i) => i % step === index % step).slice(0, DISTRACTOR_POOL);
    add({
      id: `first:${event.id}`,
      sourceId: event.id,
      topic: 'timeline',
      eras: erasForDate(event.date, periods).map(era => era.slug),
      prompt: 'Which of these happened first?',
      answer: event.name,
      accept: [],
      distractors: Array.from(new Set(picked.map(other => other.event.name))),
      allowText: false,
      explanation: `${event.name} is dated ${event.date}, before the other three.`,
      link: `/events/${event.id}/`,
      reference: firstBibleReference(event.references),
    });
  });

  // Books
  const allBooks = Array.from(new Set(
    data.events.flatMap(event => event.references).map(reference => reference.split('.')[0]).filter(code => getBookName(code))
  ));
  const newTestament = new Set(['MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'HEB']);
  for (const event of events) {
    const codes = Array.from(new Set(event.references.map(reference => reference.split('.')[0]).filter(code => getBookName(code))));
    if (codes.length !== 1) continue;
    const [code] = codes;
    const book = getBookName(code)!;
    if (mentions(`${event.name} ${event.description}`, book.replace(/^\d /, ''))) continue;
    const parallels = PARALLEL_BOOKS.filter(group => group.includes(code)).flat();
    const testament = newTestament.has(code);
    // Few narrative books exist in the New Testament, so borrow well-known ones. Psalms is
    // left out of the Old Testament choices because it retells many of these events.
    const choices = testament ? ['MAT', 'ACT', 'ROM', 'HEB', 'REV', 'GAL', 'EPH'] : [...allBooks.filter(other => !newTestament.has(other)), 'PRO', 'LEV'];
    add({
      id: `book:${event.id}`,
      sourceId: event.id,
      topic: 'books',
      eras: erasForDate(event.date, periods).map(era => era.slug),
      prompt: 'Which book of the Bible records this?',
      context: event.description,
      answer: book,
      accept: [],
      distractors: Array.from(new Set(choices)).filter(other => other !== code && !parallels.includes(other)).map(other => getBookName(other)!),
      // Several books could be typed correctly when parallel accounts exist.
      allowText: parallels.length === 0,
      explanation: describeEvent(event),
      link: `/events/${event.id}/`,
      reference: firstBibleReference(event.references),
    });
  }

  // Maps: name the marked place, or find the right pin
  for (const place of QUIZ_PLACES) {
    const region = place.regionId ? regionById.get(place.regionId) : undefined;
    const eras = place.eras ?? Array.from(regionEras.get(place.regionId!) ?? []);
    const overlapping = OVERLAPPING_PLACES.filter(group => place.regionId && group.includes(place.regionId)).flat();
    for (const view of place.views) {
      const own = projectPlace(view, place);
      const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
      // Nearest first, keeping every pair far enough apart to be told from each other.
      const pins = [own];
      const distractors: string[] = [];
      QUIZ_PLACES
        .filter(other => other !== place && other.views.includes(view) && !(other.regionId && overlapping.includes(other.regionId)))
        .map(other => ({ name: other.name, point: projectPlace(view, other) }))
        .sort((a, b) => distance(a.point, own) - distance(b.point, own))
        .forEach(({ name, point }) => {
          if (distractors.length >= DISTRACTOR_POOL || pins.some(pin => distance(pin, point) < MIN_PIN_GAP[view])) return;
          pins.push(point);
          distractors.push(name);
        });
      const shared = {
        sourceId: `map:${place.name}`,
        topic: 'geography' as const,
        eras,
        answer: place.name,
        distractors,
        explanation: `${place.name}: ${region?.description ?? place.fact}.`,
        link: region && `/regions/${region.id}/`,
        reference: place.reference ?? firstBibleReference(region?.references),
      };
      add({
        ...shared,
        id: `map:${view}:${place.name}`,
        prompt: 'Which place is marked on the map?',
        map: { view, kind: 'identify' },
        accept: [...(place.accept ?? []), ...(PLACE_ALIASES[place.regionId ?? ''] ?? []), ...(region ? uniqueTokens(region.name, placeTokenCounts) : [])],
        allowText: true,
      });
      add({
        ...shared,
        id: `pin:${view}:${place.name}`,
        prompt: `Which pin marks ${place.name.replace(/^(Dead Sea|Land|Mountains|Sea)/, 'the $1')}?`,
        map: { view, kind: 'find' },
        accept: [],
        allowText: false,
      });
    }
  }

  // Scripture: finish the verse, who said it, and which book it is in
  const newTestamentStart = BOOK_GROUPS.findIndex(group => group.includes('MAT'));
  const testamentOf = (code: string) => BOOK_GROUPS.findIndex(group => group.includes(code)) >= newTestamentStart;
  const bookOf = (passage: ScripturePassage) => passage.reference.split('.')[0];
  const speakers = (passage: ScripturePassage) => Array.from(new Set(data.passages
    .filter(other => other.speaker && other.speaker !== passage.speaker && testamentOf(bookOf(other)) === testamentOf(bookOf(passage)))
    .map(other => other.speaker!)));
  data.passages.forEach((passage, index) => {
    const where = formatReference(passage.reference);
    const code = bookOf(passage);
    const book = getBookName(code)!;
    const shared = {
      sourceId: `verse:${passage.reference}`,
      topic: 'scripture' as const,
      eras: [passage.era],
      reference: passage.reference,
    };
    const rotate = (items: string[]) => items.map((_, i) => items[(i + index) % items.length]);
    add({
      ...shared,
      id: `verse:${passage.reference}`,
      prompt: 'What is missing from this verse?',
      context: passage.text.replace(wholeWord(passage.blank, 'gi'), QUIZ_BLANK),
      answer: passage.blank,
      accept: passage.accept ?? [],
      distractors: passage.options,
      allowText: true,
      explanation: `${where}: “${passage.text}”`,
    });
    if (passage.speaker && !mentions(passage.text, passage.speaker)) {
      add({
        ...shared,
        id: `said:${passage.reference}`,
        prompt: 'Who said this?',
        context: passage.text,
        answer: passage.speaker,
        accept: nameTokens(passage.speaker).filter(token => token !== passage.speaker && token !== 'John' && token !== 'Baptist'),
        distractors: rotate(speakers(passage)).filter(name => !mentions(passage.text, name)).slice(0, DISTRACTOR_POOL),
        allowText: true,
        explanation: `${passage.speaker} said this in ${where}.`,
      });
    }
    if (!passage.skip_book && !mentions(passage.text, book.replace(/^\d /, ''))) {
      const parallels = PARALLEL_BOOKS.filter(group => group.includes(code)).flat();
      const home = BOOK_GROUPS.findIndex(group => group.includes(code));
      const usable = (group: string[]) => rotate(group.filter(other => other !== code && !parallels.includes(other)).map(other => getBookName(other)!));
      // Books of the same kind first, then the rest of the same testament.
      const others = BOOK_GROUPS.filter((group, i) => i !== home && testamentOf(group[0]) === testamentOf(code)).flat();
      add({
        ...shared,
        id: `from:${passage.reference}`,
        prompt: 'Which book of the Bible is this from?',
        context: passage.text,
        answer: book,
        accept: [],
        distractors: [...usable(BOOK_GROUPS[home]), ...usable(others)].slice(0, 5),
        // Many verses are echoed or quoted elsewhere, so a typed answer could be fairly disputed.
        allowText: false,
        explanation: `This is ${where}.`,
      });
    }
  });

  return questions;
}

/** Every name a typed answer could be confused with. */
export function getKnownNames({ persons, regions, passages }: QuizSourceData): string[] {
  return Array.from(new Set([
    ...persons.flatMap(person => [person.name, ...(person.names ?? []).map(alias => alias.name)]),
    ...regions.map(region => region.name),
    ...QUIZ_PLACES.map(place => place.name),
    ...passages.flatMap(passage => passage.speaker ?? []),
  ]));
}
