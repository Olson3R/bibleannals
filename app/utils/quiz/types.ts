import type { MapViewId } from './map-projection';

export type QuizTopic = 'people' | 'family' | 'places' | 'geography' | 'timeline' | 'order' | 'books' | 'scripture';
export type QuizFormat = 'choice' | 'text' | 'mixed';

export interface QuizMap {
  view: MapViewId;
  /** "identify": name the one marked place. "find": choose which lettered pin is the place. */
  kind: 'identify' | 'find';
  /** Name of the era the nearby places are taken from. */
  era: string;
  /** Other places to show after answering, all known in that era. */
  nearby: string[];
}

export interface QuizQuestion {
  id: string;
  /** Questions with the same source reveal each other's answers, so a quiz uses at most one. */
  sourceId: string;
  topic: QuizTopic;
  /** Slugs of the eras this question belongs to. */
  eras: string[];
  /** Set when the eras are inferred, or already part of the question or explanation. */
  hideEra?: boolean;
  prompt: string;
  /** Supporting text shown under the prompt, often with the answer blanked out. */
  context?: string;
  map?: QuizMap;
  answer: string;
  /** Other spellings and names accepted as typed answers. */
  accept: string[];
  /** For "put in order" questions: the events from first to last, and the passage for each. */
  sequence?: { names: string[]; references: string[] };
  /** Wrong choices, most plausible first. */
  distractors: string[];
  /** Whether the question also works as a typed answer. */
  allowText: boolean;
  explanation: string;
  /** Page with more about the answer, when the site has one. */
  link?: string;
  reference?: string;
}

export interface QuizSettings {
  topics: QuizTopic[];
  /** Empty means every era. */
  eras: string[];
  format: QuizFormat;
  /** A number of questions, or ENDLESS. */
  count: number;
}

export interface PreparedQuestion extends QuizQuestion {
  mode: 'choice' | 'text' | 'order';
  /** Empty for typed questions. */
  options: string[];
}

/** Count that means "keep going until I stop". */
export const ENDLESS = 0;
export const MAX_QUIZ_COUNT = 200;

export const QUIZ_BLANK = '_____';

export const QUIZ_TOPICS: { id: QuizTopic; label: string; description: string }[] = [
  { id: 'people', label: 'People', description: 'Who did what, and other names' },
  { id: 'family', label: 'Family', description: 'Parents and spouses' },
  { id: 'places', label: 'Places', description: 'Where events happened' },
  { id: 'geography', label: 'Maps', description: 'Find places on a map' },
  { id: 'timeline', label: 'Timeline', description: 'Eras, dates and what came first' },
  { id: 'order', label: 'Put in order', description: 'Arrange events from first to last' },
  { id: 'books', label: 'Books', description: 'Which book records it' },
  { id: 'scripture', label: 'Scripture', description: 'Finish the verse, who said it, which book' },
];

export const QUIZ_COUNTS = [5, 10, 20, 30];

export const DEFAULT_QUIZ_SETTINGS: QuizSettings = {
  topics: QUIZ_TOPICS.map(topic => topic.id),
  eras: [],
  format: 'choice',
  count: 10,
};
