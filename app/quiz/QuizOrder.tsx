'use client';

import { useState } from 'react';
import { formatReference } from '../utils/bible-links';
import { getBibleUrl } from '../utils/bible-urls';
import type { PreparedQuestion } from '../utils/quiz/types';
import { primaryButton, secondaryButton, textLink } from './styles';

/** Tap the events in order. Tapping a numbered one again takes it back out. */
export function QuizOrder({ question, answered, onAnswer }: {
  question: PreparedQuestion;
  answered: boolean;
  onAnswer: (given: string, correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const { names, references } = question.sequence!;
  const toggle = (name: string) =>
    setPicked(current => (current.includes(name) ? current.filter(other => other !== name) : [...current, name]));

  if (answered) {
    return (
      <ol className="mt-6 space-y-2">
        {names.map((name, i) => {
          const right = picked[i] === name;
          const place = picked.indexOf(name);
          return (
            <li key={name} className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-gray-800 dark:text-gray-200 ${
              right ? 'border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/30' : 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-red-900/30'}`}>
              <span className="w-6 shrink-0 font-bold">{i + 1}.</span>
              <span className="min-w-0 flex-1">
                <span className="font-medium">{name}</span>
                <a href={getBibleUrl(references[i])} target="_blank" rel="noopener noreferrer" className={`${textLink} block text-sm`}>{formatReference(references[i])}</a>
              </span>
              <span className="shrink-0 text-sm">{right ? '✓' : place === -1 ? '✗' : `✗ you put ${place + 1}`}</span>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="mt-6">
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">Tap the earliest first. Tap again to undo.</p>
      <div className="space-y-2">
        {question.options.map(name => {
          const position = picked.indexOf(name) + 1;
          return (
            <button key={name} type="button" onClick={() => toggle(name)} aria-pressed={position > 0}
              aria-label={position > 0 ? `${name}, number ${position}` : name}
              className={`flex min-h-[52px] w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left font-medium text-gray-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-200 ${
                position > 0 ? 'border-blue-600 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/40' : 'border-gray-300 bg-white hover:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-blue-400'}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                position > 0 ? 'bg-blue-600 text-white' : 'border-2 border-gray-300 dark:border-gray-500'}`}>{position || ''}</span>
              {name}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={primaryButton} disabled={picked.length < names.length}
          onClick={() => onAnswer(picked.join(' → '), picked.every((name, i) => name === names[i]))}>Check</button>
        <button type="button" className={secondaryButton} onClick={() => onAnswer('', false)}>I don’t know</button>
      </div>
    </div>
  );
}
