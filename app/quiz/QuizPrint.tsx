'use client';

import { useState } from 'react';
import { formatReference } from '../utils/bible-links';
import type { PreparedQuestion } from '../utils/quiz/types';
import { QuizMap } from './QuizMap';
import { QuizPassage } from './QuizPassage';
import { answerLabel, optionLetter, primaryButton, secondaryButton } from './styles';

export function QuizPrint({ questions, link, onBack }: {
  questions: PreparedQuestion[];
  /** Address that opens this same quiz online, when there is one. */
  link?: string;
  onBack: () => void;
}) {
  const [withAnswers, setWithAnswers] = useState(true);
  const line = <span className="inline-block w-64 max-w-full border-b border-gray-500">&nbsp;</span>;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" className={primaryButton} onClick={() => window.print()}>Print</button>
        <button type="button" className={secondaryButton} onClick={onBack}>Back</button>
        <label className="flex min-h-[44px] items-center gap-2 text-gray-700 dark:text-gray-300">
          <input type="checkbox" className="h-4 w-4" checked={withAnswers} onChange={event => setWithAnswers(event.target.checked)} />
          Include answer key on its own page
        </label>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-900 shadow-sm print:border-0 print:p-0 print:shadow-none sm:p-8">
        <h1 className="text-2xl font-bold">Bible Quiz</h1>
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <span>Name {line}</span>
          <span>Score ______ of {questions.length}</span>
        </div>

        <ol className="mt-6 space-y-6">
          {questions.map((question, index) => (
            <li key={index} className="flex gap-3 break-inside-avoid">
              <span className="w-7 shrink-0 text-right font-semibold">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{question.prompt}</p>
                <QuizPassage question={question} className="mt-1" />
                <QuizMap question={question} paper />
                {question.mode === 'text' ? (
                  <p className="mt-4">{line}</p>
                ) : question.map?.kind === 'find' ? (
                  <p className="mt-2">Circle one: {question.options.map((option, i) => <span key={option} className="ml-4 font-semibold">{optionLetter(i)}</span>)}</p>
                ) : (
                  <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
                    {question.options.map((option, i) => <li key={option}><span className="font-semibold">{optionLetter(i)}.</span> {option}</li>)}
                  </ul>
                )}
                {question.mode === 'order' && <p className="mt-3">Letters in order: ____ , ____ , ____ , ____</p>}
              </div>
            </li>
          ))}
        </ol>

        {withAnswers && (
          <section className="mt-10 break-before-page border-t border-gray-300 pt-6 print:mt-0 print:border-0 print:pt-0">
            <h2 className="text-xl font-bold">Answer key</h2>
            <ol className="mt-4 space-y-1 text-sm">
              {questions.map((question, index) => (
                <li key={index} className="flex gap-3 break-inside-avoid">
                  <span className="w-7 shrink-0 text-right font-semibold">{index + 1}.</span>
                  <span>
                    <span className="font-semibold">{answerLabel(question)}</span>
                    {question.sequence && <span className="text-gray-600"> ({question.sequence.references.map(formatReference).join('; ')})</span>}
                    {question.reference && <span className="text-gray-600"> ({formatReference(question.reference)})</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="mt-8 break-words text-xs text-gray-600">
          {link ? `Take this quiz online: ${link}` : 'From Bible Annals, bibleannals.com'}
          <br />Scripture quotations are from the King James Version.
        </p>
      </div>
    </div>
  );
}
