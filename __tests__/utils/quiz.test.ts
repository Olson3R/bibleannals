import { getEvents, getPassages, getPersons, getRegions, getTimelinePeriods } from '../../app/utils/data-loader';
import { parseDateRange } from '../../app/utils/date-parsing';
import { isAnswerCorrect } from '../../app/utils/quiz/answer-matching';
import * as curation from '../../app/utils/quiz/curation';
import { EVENT_SEQUENCES, SEQUENCE_DETAILS } from '../../app/utils/quiz/sequences';
import { decodePool, encodePool } from '../../app/utils/quiz/pool-encoding';
import { buildQuestionPool, getKnownNames } from '../../app/utils/quiz/question-pool';
import { buildQuiz, createRandom, extendQuiz, prepareQuestions, settingsFromParams, settingsToParams } from '../../app/utils/quiz/session';
import { getMapLabels, getPins, getScale, labelBox, labelSize } from '../../app/utils/quiz/map-labels';
import { QUIZ_PLACES } from '../../app/utils/quiz/map-places';
import { MIN_PIN_GAP, projectPlace } from '../../app/utils/quiz/map-projection';
import shapes from '../../app/utils/quiz/map-shapes.json';
import { DEFAULT_QUIZ_SETTINGS, ENDLESS, QUIZ_BLANK, QUIZ_TOPICS } from '../../app/utils/quiz/types';

const data = { events: getEvents(), persons: getPersons(), regions: getRegions(), periods: getTimelinePeriods(), passages: getPassages() };
const pool = buildQuestionPool(data);
const knownNames = getKnownNames(data);
const ids = (questions: { id: string }[]) => questions.map(q => q.id);

describe('question pool', () => {
  test('has questions for every topic and every era', () => {
    QUIZ_TOPICS.forEach(({ id }) => expect(pool.filter(q => q.topic === id).length).toBeGreaterThan(90));
    data.periods.forEach(({ slug }) => expect(pool.some(q => q.eras.includes(slug))).toBe(true));
  });

  test('ids are unique', () => {
    expect(new Set(ids(pool)).size).toBe(pool.length);
  });

  test('every question has one right answer and at least three distinct wrong ones', () => {
    const broken = pool.filter(q => !q.sequence).filter(q =>
      q.distractors.length < 3 ||
      new Set(q.distractors).size !== q.distractors.length ||
      q.distractors.some(option => option === q.answer || q.accept.includes(option)));
    expect(ids(broken)).toEqual([]);
  });

  test('the question text never contains the answer', () => {
    const leaking = pool.filter(q =>
      (['people', 'places', 'books', 'scripture'].includes(q.topic) || q.id.startsWith('map:')) &&
      `${q.prompt} ${q.context ?? ''}`.toLowerCase().split(/[^\p{L}\d]+/u).join(' ').includes(` ${q.answer.toLowerCase()} `));
    expect(ids(leaking)).toEqual([]);
    expect(pool.find(q => q.id === 'who:NOAH_BUILDS_ARK:NOAH')?.context).toMatch(new RegExp(`^${QUIZ_BLANK} obeys`));
  });

  test('every link points at an existing page', () => {
    const pages = new Set([
      ...data.events.map(e => `/events/${e.id}/`),
      ...data.persons.map(p => `/people/${p.id}/`),
      ...data.periods.map(p => `/periods/${p.slug}/`),
      ...data.regions.map(r => `/regions/${r.id}/`),
    ]);
    expect(ids(pool.filter(q => q.link !== undefined && !pages.has(q.link)))).toEqual([]);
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
      ...[...curation.AMBIGUOUS_NAMES, ...curation.UNCERTAIN_ERAS, ...curation.UNRELIABLE_PARENTS, ...curation.UNRELIABLE_SPOUSES, ...Object.keys(curation.PERSON_ALIASES)].filter(id => !personIds.has(id)),
      ...[...curation.BROAD_REGIONS, ...curation.OVERLAPPING_PLACES.flat(), ...Object.keys(curation.PLACE_ALIASES)].filter(id => !regionIds.has(id)),
    ];
    expect(missing).toEqual([]);
  });

  test('encoding round-trips', () => {
    expect(decodePool(JSON.parse(JSON.stringify(encodePool(pool))))).toEqual(pool.map(q => ({ context: undefined, reference: undefined, link: undefined, map: undefined, hideEra: undefined, sequence: undefined, ...q })));
  });
});

describe('map questions', () => {
  test('every place has a map question, a reference and an era', () => {
    const geography = pool.filter(q => q.topic === 'geography');
    QUIZ_PLACES.forEach(place => place.views.forEach(view =>
      expect(ids(geography)).toEqual(expect.arrayContaining([`map:${view}:${place.name}`, `pin:${view}:${place.name}`]))));
    expect(ids(geography.filter(q => !q.reference || q.eras.length === 0))).toEqual([]);
  });

  test('region places use the region name, and new eras exist', () => {
    const slugs = data.periods.map(p => p.slug);
    QUIZ_PLACES.forEach(place => {
      if (place.regionId) expect(data.regions.find(r => r.id === place.regionId)?.name).toBe(place.name);
      place.eras?.forEach(era => expect(slugs).toContain(era));
    });
  });

  test('pins are inside the map and never touch', () => {
    pool.filter(q => q.map).forEach(q => {
      const view = q.map!.view;
      const points = [q.answer, ...q.distractors].map(name => projectPlace(view, QUIZ_PLACES.find(p => p.name === name && p.views.includes(view))!));
      points.forEach((a, i) => {
        expect(a.x).toBeGreaterThan(20);
        expect(a.y).toBeGreaterThan(20);
        expect(a.x).toBeLessThan(shapes[view].width - 20);
        expect(a.y).toBeLessThan(shapes[view].height - 20);
        points.slice(i + 1).forEach(b => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(MIN_PIN_GAP[view]));
      });
    });
  });
});

describe('map labels', () => {
  const mapQuestions = pool.filter(q => q.map);
  // Several draws of each question, since the wrong choices and so the pins vary.
  const prepared = [1, 2, 3, 4].flatMap(seed => prepareQuestions(mapQuestions, seed === 4 ? 'text' : 'choice', createRandom(seed)));

  test('nothing on the map names the answer or a choice until it is answered', () => {
    const leaking = prepared.filter(q => getMapLabels(q, false).some(label =>
      label.kind !== 'water' || label.name === q.answer || q.options.includes(label.name)));
    expect(ids(leaking)).toEqual([]);
  });

  test('every unanswered map keeps at least one landmark', () => {
    expect(ids(prepared.filter(q => getMapLabels(q, false).length === 0))).toEqual([]);
  });

  test('after answering, the right pin is always named and the others nearly always', () => {
    const draws = Array.from({ length: 12 }, (_, seed) => prepareQuestions(mapQuestions, 'choice', createRandom(seed))).flat();
    const namesOn = (q: typeof draws[number]) => getMapLabels(q, true).filter(label => label.kind === 'pin').map(label => label.name);
    expect(Array.from(new Set(ids(draws.filter(q => !namesOn(q).includes(q.answer)))))).toEqual([]);
    // A tight cluster may leave one out; the answer buttons still name every pin.
    const incomplete = draws.filter(q => namesOn(q).length < getPins(q).length);
    expect(incomplete.length / draws.length).toBeLessThan(0.01);
  });

  test('labels stay on the map and never cover each other, a pin or the scale', () => {
    const bad = prepared.filter(q => [false, true].some(answered => {
      const { view } = q.map!;
      const boxes = [...getMapLabels(q, answered).map(label => labelBox(label, labelSize(view))), getScale(view).box];
      const hits = (x: number, y: number, box: typeof boxes[number]) => x > box.left && x < box.right && y > box.top && y < box.bottom;
      return boxes.some((a, i) =>
        a.left < 0 || a.top < 0 || a.right > shapes[view].width || a.bottom > shapes[view].height ||
        getPins(q).some(pin => hits(pin.x, pin.y, a)) ||
        boxes.slice(i + 1).some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    }));
    expect(Array.from(new Set(ids(bad)))).toEqual([]);
  });
});

describe('time questions', () => {
  const start = (date: string) => parseDateRange(date).startYear!;
  const eraOf = (slug: string) => data.periods.find(p => p.slug === slug)!;

  /** Chapter and verse where a passage starts and ends, so passages in one book can be compared. */
  const passage = (reference: string) => {
    const [book, chapter, ...rest] = reference.replace('.KJV', '').split('.');
    const numbers = rest.join('.').split(/[-.]/).map(Number);
    const at = (c: number, v: number) => c * 1000 + v;
    const begin = at(Number(chapter), numbers[0]);
    const end = numbers.length === 3 ? at(numbers[1], numbers[2]) : at(Number(chapter), numbers[numbers.length - 1]);
    return { book, begin, end };
  };
  const eventById = new Map(data.events.map(e => [e.id, e]));
  const referenceOf = (id: string) => SEQUENCE_DETAILS[id]?.reference ?? eventById.get(id)!.references[0];

  test('sequences only use known biblical events, once each', () => {
    EVENT_SEQUENCES.forEach(sequence => {
      expect(sequence.filter(id => !eventById.has(id) || curation.DUPLICATE_EVENTS.has(id))).toEqual([]);
      expect(new Set(sequence).size).toBe(sequence.length);
      expect(sequence.length).toBeGreaterThanOrEqual(4);
    });
    const used = new Set(EVENT_SEQUENCES.flat());
    expect(Object.keys(SEQUENCE_DETAILS).filter(id => !used.has(id))).toEqual([]);
  });

  test('sequences follow the order of the passages wherever a book continues', () => {
    const wrong = EVENT_SEQUENCES.flatMap(sequence => sequence.slice(1).flatMap((id, i) => {
      const [before, after] = [passage(referenceOf(sequence[i])), passage(referenceOf(id))];
      return before.book === after.book && after.begin < before.begin ? [`${sequence[i]} > ${id}`] : [];
    }));
    expect(wrong).toEqual([]);
  });

  test('sequences never contradict each other', () => {
    const contradictions = EVENT_SEQUENCES.flatMap(a => EVENT_SEQUENCES.flatMap(b => {
      const shared = a.filter(id => b.includes(id));
      return shared.join() === b.filter(id => a.includes(id)).join() ? [] : [shared.join()];
    }));
    expect(contradictions).toEqual([]);
  });

  test('every ordering question comes from a sequence and names its passages', () => {
    const order = pool.filter(q => q.topic === 'order');
    order.forEach(q => {
      const eventIds = q.id.split(':').slice(1);
      expect(EVENT_SEQUENCES.some(sequence => {
        const positions = eventIds.map(id => sequence.indexOf(id));
        return positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1]));
      })).toBe(true);
      expect(q.sequence!.references).toEqual(eventIds.map(referenceOf));
      expect(new Set(q.sequence!.names).size).toBe(4);
      q.sequence!.names.forEach(name => expect(name).not.toMatch(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/i));
    });
    for (let seed = 0; seed < 10; seed++) {
      prepareQuestions(order, 'choice', createRandom(seed)).forEach(q => {
        expect(q.mode).toBe('order');
        expect(q.options).not.toEqual(q.sequence!.names);
      });
    }
  });

  test('every question about the Bible shows a passage with its answer', () => {
    // Only church history, and questions about the eras themselves, have none.
    const biblical = new Set([...data.events, ...data.persons].filter(item => item.references?.some(r => /^[1-3]?[A-Z]{2,3}\.\d/.test(r))).map(item => item.id));
    const missing = pool.filter(q => !q.reference && !q.sequence && !/^(span|covers):/.test(q.id) && biblical.has(q.sourceId));
    expect(ids(missing)).toEqual([]);
  });

  test('wrong years are clearly different from the right one and never year zero', () => {
    pool.filter(q => q.id.startsWith('when:')).forEach(q => {
      q.distractors.forEach(option => {
        expect(option).toMatch(/^[1-9]\d* (BC|AD)$/);
        expect(Math.abs(start(option) - start(q.answer))).toBeGreaterThanOrEqual(39);
      });
    });
  });

  test('neighbouring eras are never offered for when someone lived', () => {
    const position = (name: string) => data.periods.findIndex(p => p.name === name);
    pool.filter(q => q.id.startsWith('lived:')).forEach(q => {
      expect(eraOf(q.eras[0]).name).toBe(q.answer);
      q.distractors.forEach(option => expect(Math.abs(position(option) - position(q.answer))).toBeGreaterThan(1));
    });
  });

  test('eras are listed in order', () => {
    const slugs = data.periods.map(p => p.slug);
    pool.forEach(q => expect(q.eras).toEqual(slugs.filter(slug => q.eras.includes(slug))));
  });

  test('a map only adds places from the era it names', () => {
    const nearby = (id: string) => pool.find(q => q.id === id)!.map!;
    expect(nearby('map:holy-land:Jericho').era).toBe('Wilderness & Conquest');
    expect(nearby('map:holy-land:Jericho').nearby).toEqual(expect.arrayContaining(['Hazor', 'Shiloh']));
    ['Caesarea', 'Nazareth', 'Capernaum', 'Samaria'].forEach(later => expect(nearby('map:holy-land:Jericho').nearby).not.toContain(later));
    expect(nearby('map:holy-land:Nazareth').nearby).not.toContain('Hazor');
    expect(ids(pool.filter(q => q.map && q.map.nearby.length === 0))).toEqual([]);
  });
});

describe('scripture questions', () => {
  test('every passage has its blank, a real era, and choices that are not in the text', () => {
    const slugs = data.periods.map(p => p.slug);
    data.passages.forEach(passage => {
      const question = pool.find(q => q.id === `verse:${passage.reference}`);
      expect(question?.context).toContain(QUIZ_BLANK);
      expect(slugs).toContain(passage.era);
      passage.options.forEach(option => expect(question!.context!.toLowerCase().split(/[^a-z]+/)).not.toContain(option.toLowerCase()));
    });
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
        if (q.sequence) expect([...q.options].sort()).toEqual([...q.sequence.names].sort());
        else expect(q.options).toContain(q.answer);
      });
    }
  });

  test('any number of questions can be asked for', () => {
    [1, 7, 33, 200].forEach(count => expect(buildQuiz(pool, { ...settings, count }, 5)).toHaveLength(count));
  });

  test('an endless quiz repeats nothing until every question is used, then carries on', () => {
    const endless = { ...settings, topics: ['geography' as const], count: ENDLESS };
    const total = pool.filter(q => q.topic === 'geography').length;
    let quiz = buildQuiz(pool, endless, 3);
    while (quiz.length < total) quiz = extendQuiz(quiz, pool, endless, 3);
    expect(new Set(ids(quiz)).size).toBe(total);
    expect(quiz).toHaveLength(total);
    expect(extendQuiz(quiz, pool, endless, 3).length).toBeGreaterThan(total);
    expect(extendQuiz(buildQuiz(pool, endless, 3), pool, endless, 3)).toEqual(quiz.slice(0, 40));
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
    const long = { ...custom, count: 137 };
    const endless = { ...custom, count: ENDLESS };
    expect(settingsFromParams(settingsToParams(long, 7), slugs).settings).toEqual(long);
    expect(settingsFromParams(settingsToParams(endless, 7), slugs).settings).toEqual(endless);
    expect(settingsFromParams(new URLSearchParams('count=0'), slugs).settings.count).toBe(DEFAULT_QUIZ_SETTINGS.count);
    expect(settingsFromParams(new URLSearchParams('topics=x&eras=y&format=z&count=999&seed=-1'), slugs))
      .toEqual({ settings: DEFAULT_QUIZ_SETTINGS, seed: null });
  });
});
