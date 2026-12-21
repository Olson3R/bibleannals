// The pool repeats the same names and descriptions many times. Storing each string once
// and referring to it by position makes the quiz page several times smaller.

import type { QuizMap, QuizQuestion, QuizTopic } from './types';

type EncodedQuestion = [
  id: number, sourceId: number, topic: number, eras: number[], prompt: number, context: number,
  answer: number, accept: number[], distractors: number[], allowText: 0 | 1,
  explanation: number, link: number, reference: number, mapView: number, mapKind: number,
  mapEra: number, nearby: number[], hideEra: 0 | 1, names: number[], references: number[],
];

export interface EncodedPool {
  strings: string[];
  questions: EncodedQuestion[];
}

const NONE = -1;

export function encodePool(pool: QuizQuestion[]): EncodedPool {
  const positions = new Map<string, number>();
  const ref = (text: string | undefined): number => {
    if (text === undefined) return NONE;
    if (!positions.has(text)) positions.set(text, positions.size);
    return positions.get(text)!;
  };
  const questions = pool.map((q): EncodedQuestion => [
    ref(q.id), ref(q.sourceId), ref(q.topic), q.eras.map(ref), ref(q.prompt), ref(q.context),
    ref(q.answer), q.accept.map(ref), q.distractors.map(ref), q.allowText ? 1 : 0,
    ref(q.explanation), ref(q.link), ref(q.reference), ref(q.map?.view), ref(q.map?.kind),
    ref(q.map?.era), (q.map?.nearby ?? []).map(ref), q.hideEra ? 1 : 0, (q.sequence?.names ?? []).map(ref), (q.sequence?.references ?? []).map(ref),
  ]);
  return { strings: Array.from(positions.keys()), questions };
}

export function decodePool({ strings, questions }: EncodedPool): QuizQuestion[] {
  const optional = (position: number) => (position === NONE ? undefined : strings[position]);
  const list = (positions: number[]) => positions.map(position => strings[position]);
  return questions.map(([id, sourceId, topic, eras, prompt, context, answer, accept, distractors, allowText, explanation, link, reference, mapView, mapKind, mapEra, nearby, hideEra, names, references]) => ({
    id: strings[id],
    sourceId: strings[sourceId],
    topic: strings[topic] as QuizTopic,
    eras: list(eras),
    prompt: strings[prompt],
    context: optional(context),
    answer: strings[answer],
    accept: list(accept),
    distractors: list(distractors),
    allowText: allowText === 1,
    explanation: strings[explanation],
    link: optional(link),
    reference: optional(reference),
    map: mapView === NONE ? undefined : { view: strings[mapView], kind: strings[mapKind], era: strings[mapEra], nearby: list(nearby) } as QuizMap,
    hideEra: hideEra === 1 ? true : undefined,
    sequence: names.length > 0 ? { names: list(names), references: list(references) } : undefined,
  }));
}
