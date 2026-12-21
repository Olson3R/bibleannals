// Turns the question pool and the visitor's settings into one quiz

import { DEFAULT_QUIZ_SETTINGS, QUIZ_COUNTS, QUIZ_TOPICS } from './types';
import type { PreparedQuestion, QuizFormat, QuizQuestion, QuizSettings, QuizTopic } from './types';

const MAX_PER_ANSWER = 2;
const CHOICES = 4;

/** Small seeded generator (mulberry32), so a shared link reproduces the same quiz. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getMatchingQuestions(pool: QuizQuestion[], settings: QuizSettings): QuizQuestion[] {
  return pool.filter(question =>
    settings.topics.includes(question.topic) &&
    (settings.eras.length === 0 || question.eras.some(era => settings.eras.includes(era))) &&
    (settings.format !== 'text' || question.allowText)
  );
}

/** Chooses which questions to ask, rotating through the topics so none crowds out the rest. */
function selectQuestions(pool: QuizQuestion[], settings: QuizSettings, random: () => number): QuizQuestion[] {
  const queues = shuffle(settings.topics, random).map(topic =>
    shuffle(getMatchingQuestions(pool, { ...settings, topics: [topic] }), random)
  );
  const selected: QuizQuestion[] = [];
  const usedSources = new Set<string>();
  const answerCounts = new Map<string, number>();

  while (selected.length < settings.count && queues.some(queue => queue.length > 0)) {
    for (const queue of queues) {
      if (selected.length >= settings.count) break;
      while (queue.length > 0) {
        const question = queue.pop()!;
        const timesUsed = answerCounts.get(question.answer) ?? 0;
        if (usedSources.has(question.sourceId) || timesUsed >= MAX_PER_ANSWER) continue;
        usedSources.add(question.sourceId);
        answerCounts.set(question.answer, timesUsed + 1);
        selected.push(question);
        break;
      }
    }
  }
  return selected;
}

export function prepareQuestions(
  questions: QuizQuestion[], format: QuizFormat, random: () => number
): PreparedQuestion[] {
  return questions.map(question => {
    const asText = question.allowText && (format === 'text' || (format === 'mixed' && random() < 0.5));
    if (asText) return { ...question, mode: 'text', options: [] };
    const wrong = shuffle(question.distractors, random).slice(0, CHOICES - 1);
    return { ...question, mode: 'choice', options: shuffle([question.answer, ...wrong], random) };
  });
}

export function buildQuiz(pool: QuizQuestion[], settings: QuizSettings, seed: number): PreparedQuestion[] {
  const random = createRandom(seed);
  return prepareQuestions(shuffle(selectQuestions(pool, settings, random), random), settings.format, random);
}

export function settingsToParams(settings: QuizSettings, seed: number): URLSearchParams {
  const params = new URLSearchParams();
  if (settings.topics.length !== QUIZ_TOPICS.length) params.set('topics', settings.topics.join(','));
  if (settings.eras.length > 0) params.set('eras', settings.eras.join(','));
  params.set('format', settings.format);
  params.set('count', String(settings.count));
  params.set('seed', String(seed));
  return params;
}

/** Reads settings from a link, falling back to the default for anything missing or invalid. */
export function settingsFromParams(
  params: URLSearchParams, eraSlugs: string[]
): { settings: QuizSettings; seed: number | null } {
  const list = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean);
  const topics = QUIZ_TOPICS.map(topic => topic.id).filter(id => list('topics').includes(id)) as QuizTopic[];
  const format = params.get('format');
  const count = Number(params.get('count'));
  const seed = params.get('seed');
  return {
    settings: {
      topics: topics.length > 0 ? topics : DEFAULT_QUIZ_SETTINGS.topics,
      eras: eraSlugs.filter(slug => list('eras').includes(slug)),
      format: format === 'text' || format === 'mixed' ? format : 'choice',
      count: QUIZ_COUNTS.includes(count) ? count : DEFAULT_QUIZ_SETTINGS.count,
    },
    seed: seed && /^\d{1,10}$/.test(seed) ? Number(seed) : null,
  };
}
