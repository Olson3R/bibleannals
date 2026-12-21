import type { PreparedQuestion } from '../utils/quiz/types';

export const card = 'rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6';
const focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900';
export const primaryButton = `min-h-[44px] rounded-lg bg-blue-600 px-5 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
export const secondaryButton = `min-h-[44px] rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 ${focus}`;
export const textLink = 'text-blue-600 underline-offset-2 hover:underline dark:text-blue-400';
export const toggle = (selected: boolean) =>
  `min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focus} ${selected
    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-900/40 dark:text-blue-100'
    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'}`;

export const optionLetter = (index: number) => String.fromCharCode(65 + index);

/** The answer as shown to the player, with its letter where the question uses letters. */
export function answerLabel(question: PreparedQuestion): string {
  if (question.mode === 'text') return question.answer;
  if (question.sequence) return question.sequence.names.map(name => optionLetter(question.options.indexOf(name))).join(', ');
  const letter = optionLetter(question.options.indexOf(question.answer));
  return question.map?.kind === 'find' ? `Pin ${letter}` : `${letter}. ${question.answer}`;
}
