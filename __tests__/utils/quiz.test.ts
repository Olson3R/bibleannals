import { getEvents, getPersons, getRegions, getTimelinePeriods } from '../../app/utils/data-loader';
import { isAnswerCorrect } from '../../app/utils/quiz/answer-matching';
import * as curation from '../../app/utils/quiz/curation';
import { decodePool, encodePool } from '../../app/utils/quiz/pool-encoding';
import { buildQuestionPool, getKnownNames } from '../../app/utils/quiz/question-pool';
import { buildQuiz, settingsFromParams, settingsToParams } from '../../app/utils/quiz/session';
import { DEFAULT_QUIZ_SETTINGS, QUIZ_BLANK, QUIZ_TOPICS } from '../../app/utils/quiz/types';

const data = { events: getEvents(), persons: getPersons(), regions: getRegions(), periods: getTimelinePeriods() };
const pool = buildQuestionPool(data);
const knownNames = getKnownNames(data);
const ids = (questions: { id: string }[]) => questions.map(q => q.id);

describe('question pool', () => {
  test('has questions for every topic and every era', () => {
    QUIZ_TOPICS.forEach(({ id }) => expect(pool.filter(q => q.topic === id).length).toBeGreaterThan(100));
    data.periods.forEach(({ slug }) => expect(pool.some(q => q.eras.includes(slug))).toBe(true));
  });

  test('ids are unique', () => {
    expect(new Set(ids(pool)).size).toBe(pool.length);
  });

  test('every question has one right answer and at least three distinct wrong ones', () => {
    const broken = pool.filter(q =>
      q.distractors.length < 3 ||
      new Set(q.distractors).size !== q.distractors.length ||
      q.distractors.some(option => option === q.answer || q.accept.includes(option)));
    expect(ids(broken)).toEqual([]);
  });

  test('the question text never contains the answer', () => {
    const leaking = pool.filter(q =>
      ['people', 'places', 'books'].includes(q.topic) &&
      `${q.prompt} ${q.context ?? ''}`.toLowerCase().split(/[^\p{L}\d]+/u).join(' ').includes(` ${q.answer.toLowerCase()} `));
    expect(ids(leaking)).toEqual([]);
    expect(pool.find(q => q.id === 'who:NOAH_BUILDS_ARK:NOAH')?.context).toMatch(new RegExp(`^${QUIZ_BLANK} obeys`));
  });

  test('every link points at an existing page', () => {
    const pages = new Set([
      ...data.events.map(e => `/events/${e.id}/`),
      ...data.persons.map(p => `/people/${p.id}/`),
      ...data.periods.map(p => `/periods/${p.slug}/`),
    ]);
    expect(ids(pool.filter(q => !pages.has(q.link)))).toEqual([]);
  });

  test('typed questions accept their own answer and reject their wrong choices', () => {
    const typed = pool.filter(q => q.allowText);
    const accepts = (q: typeof pool[number], text: string) => isAnswerCorrect(text, [q.answer, ...q.accept], knownNames);
    expect(ids(typed.filter(q => !accepts(q, q.answer)))).toEqual([]);
    expect(ids(typed.filter(q => q.distractors.some(option => accepts(q, option))))).toEqual([]);
  });

  test('curation lists only mention entries that exist', () => {
    const eventIds = new Set(data.events.map(e => e.id));
    const personIds = new Set(data.persons.map(p => p.id));
    const regionIds = new Set(data.regions.map(r => r.id));
    const missing = [
      ...[...curation.DUPLICATE_EVENTS, ...curation.UNRELIABLE_DATES, ...curation.UNRELIABLE_PLACES, ...Object.keys(curation.CAMEO_APPEARANCES)].filter(id => !eventIds.has(id)),
      ...[...curation.AMBIGUOUS_NAMES, ...curation.UNRELIABLE_PARENTS, ...curation.UNRELIABLE_SPOUSES, ...Object.keys(curation.PERSON_ALIASES)].filter(id => !personIds.has(id)),
      ...[...curation.BROAD_REGIONS, ...curation.OVERLAPPING_PLACES.flat(), ...Object.keys(curation.PLACE_ALIASES)].filter(id => !regionIds.has(id)),
    ];
    expect(missing).toEqual([]);
  });

  test('encoding round-trips', () => {
    expect(decodePool(JSON.parse(JSON.stringify(encodePool(pool))))).toEqual(pool.map(q => ({ context: undefined, reference: undefined, ...q })));
  });
});

describe('typed answers', () => {
  const check = (typed: string, ...accepted: string[]) => isAnswerCorrect(typed, accepted, knownNames);

  test.each([
    ['moses', 'Moses'], ['  MOSES! ', 'Moses'], ['king david', 'David'], ['Nebuchadnezar', 'Nebuchadnezzar'],
    ['mt sinai', 'Mount Sinai'], ['the garden of eden', 'Garden of Eden'], ['first samuel', '1 Samuel'],
    ['Oscar Romero', 'Óscar Romero'], ['Jabesh Gilead', 'Jabesh-gilead'], ['Melchizedec', 'Melchizedek'],
  ])('accepts %s for %s', (typed, answer) => expect(check(typed, answer)).toBe(true));

  test.each([
    ['', 'Moses'], ['?', 'Moses'], ['Aaron', 'Moses'], ['Elisha', 'Elijah'], ['2 Samuel', '1 Samuel'],
    ['Samuel', '1 Samuel'], ['Ada', 'Adam'], ['Hosea', 'Joshua'],
  ])('rejects "%s" for %s', (typed, answer) => expect(check(typed, answer)).toBe(false));

  test('accepts other names', () => expect(check('israel', 'Jacob', 'Israel')).toBe(true));
});

describe('building a quiz', () => {
  const settings = { ...DEFAULT_QUIZ_SETTINGS, count: 20 };

  test('the same seed gives the same quiz, a different seed a different one', () => {
    expect(buildQuiz(pool, settings, 42)).toEqual(buildQuiz(pool, settings, 42));
    expect(ids(buildQuiz(pool, settings, 42))).not.toEqual(ids(buildQuiz(pool, settings, 43)));
  });

  test('covers all chosen topics without repeating an event or overusing an answer', () => {
    for (let seed = 0; seed < 50; seed++) {
      const quiz = buildQuiz(pool, settings, seed);
      expect(quiz).toHaveLength(20);
      expect(new Set(quiz.map(q => q.topic)).size).toBe(QUIZ_TOPICS.length);
      expect(new Set(quiz.map(q => q.sourceId)).size).toBe(20);
      quiz.forEach(q => {
        expect(quiz.filter(other => other.answer === q.answer).length).toBeLessThanOrEqual(2);
        expect(q.options).toHaveLength(4);
        expect(q.options).toContain(q.answer);
      });
    }
  });

  test('respects topics, eras and format', () => {
    const quiz = buildQuiz(pool, { topics: ['people', 'timeline'], eras: ['judges-period'], format: 'text', count: 5 }, 1);
    expect(quiz.length).toBeGreaterThan(0);
    quiz.forEach(q => {
      expect(q.topic).toBe('people');
      expect(q.eras).toContain('judges-period');
      expect(q.mode).toBe('text');
    });
  });

  test('settings survive a round trip through the link, and bad links fall back to defaults', () => {
    const slugs = data.periods.map(p => p.slug);
    const custom = { topics: ['people' as const, 'books' as const], eras: ['exile-return'], format: 'mixed' as const, count: 5 };
    expect(settingsFromParams(settingsToParams(custom, 7), slugs)).toEqual({ settings: custom, seed: 7 });
    expect(settingsFromParams(new URLSearchParams('topics=x&eras=y&format=z&count=999&seed=-1'), slugs))
      .toEqual({ settings: DEFAULT_QUIZ_SETTINGS, seed: null });
  });
});
