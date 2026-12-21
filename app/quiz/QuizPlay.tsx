'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatReference } from '../utils/bible-links';
import { getBibleUrl } from '../utils/bible-urls';
import { isAnswerCorrect } from '../utils/quiz/answer-matching';
import { QUIZ_TOPICS } from '../utils/quiz/types';
import type { PreparedQuestion } from '../utils/quiz/types';
import { canHintEra, QuizEraLine } from './QuizEraLine';
import { QuizMap } from './QuizMap';
import { QuizOrder } from './QuizOrder';
import { QuizPassage } from './QuizPassage';
import type { QuizEra } from './QuizSetup';
import { answerLabel, card, optionLetter, primaryButton, secondaryButton, textLink } from './styles';

export interface QuizResult {
  question: PreparedQuestion;
  /** Empty when skipped. */
  given: string;
  correct: boolean;
}

export function QuizPlay({ questions, knownNames, eras, onNearEnd, onFinish, onQuit }: {
  questions: PreparedQuestion[];
  knownNames: string[];
  eras: QuizEra[];
  /** Given for endless quizzes, which add more questions before running out. */
  onNearEnd?: () => void;
  onFinish: (results: QuizResult[]) => void;
  onQuit: () => void;
}) {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [hinted, setHinted] = useState(false);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const question = questions[index];
  const result = results[index];
  const answered = result !== undefined;
  const hasMap = question.map !== undefined;
  const isLast = index === questions.length - 1;
  const score = results.filter(item => item.correct).length;

  // Keep keyboard and screen reader users on the part of the page that just changed.
  useEffect(() => {
    // Maps gain place names once answered, so don't scroll them out of view.
    if (answered) nextRef.current?.focus({ preventScroll: hasMap });
    else (inputRef.current ?? promptRef.current)?.focus();
  }, [index, answered, hasMap]);

  const answer = (given: string, correct: boolean) => {
    if (!answered) setResults([...results, { question, given, correct }]);
  };

  const submitTyped = (event: FormEvent) => {
    event.preventDefault();
    if (typed.trim()) answer(typed.trim(), isAnswerCorrect(typed, [question.answer, ...question.accept], knownNames));
  };

  const next = () => {
    if (onNearEnd && index >= questions.length - 2) onNearEnd();
    if (isLast && !onNearEnd) return onFinish(results);
    setTyped('');
    setHinted(false);
    setIndex(index + 1);
  };

  const optionStyle = (option: string) => {
    if (!answered) return 'border-gray-300 bg-white hover:border-blue-500 hover:bg-blue-50 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-blue-400 dark:hover:bg-gray-700';
    if (option === question.answer) return 'border-green-600 bg-green-50 dark:border-green-500 dark:bg-green-900/30';
    if (option === result.given) return 'border-red-600 bg-red-50 dark:border-red-500 dark:bg-red-900/30';
    return 'border-gray-200 bg-white opacity-60 dark:border-gray-700 dark:bg-gray-800';
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
        <span>Question {index + 1}{!onNearEnd && ` of ${questions.length}`}</span>
        <span>{score}{onNearEnd && ` of ${results.length}`} correct</span>
      </div>
      {!onNearEnd && (
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700" aria-hidden="true">
          <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${(results.length / questions.length) * 100}%` }} />
        </div>
      )}

      <div className={card}>
        <p className="text-sm font-medium text-blue-700 dark:text-blue-300">{QUIZ_TOPICS.find(topic => topic.id === question.topic)?.label}</p>
        <h1 ref={promptRef} tabIndex={-1} className="mt-1 text-xl font-semibold text-gray-800 focus:outline-none dark:text-gray-200">{question.prompt}</h1>
        <QuizPassage question={question} className="mt-3 text-lg leading-relaxed text-gray-700 dark:text-gray-300" />
        <QuizMap question={question} answered={answered} onPick={option => answer(option, option === question.answer)} />

        {!answered && canHintEra(question) && (
          <div className="mt-3 text-sm text-gray-700 dark:text-gray-300" aria-live="polite">
            {hinted
              ? <QuizEraLine question={question} eras={eras} />
              : <button type="button" className={`${textLink} min-h-[44px]`} onClick={() => setHinted(true)}>Show era</button>}
          </div>
        )}

        {question.mode === 'order' ? (
          <QuizOrder key={index} question={question} answered={answered} onAnswer={answer} />
        ) : question.mode === 'choice' ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {question.options.map((option, i) => (
              <button key={option} type="button" disabled={answered} onClick={() => answer(option, option === question.answer)}
                className={`min-h-[52px] rounded-lg border-2 px-4 py-3 text-left font-medium text-gray-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-200 ${optionStyle(option)}`}>
                {/* Naming the pins before an answer would give it away. */}
                {question.map?.kind === 'find' ? `Pin ${optionLetter(i)}${answered ? `: ${option}` : ''}` : option}
                {answered && option === question.answer && <span aria-hidden="true"> ✓</span>}
                {answered && option === result.given && !result.correct && <span aria-hidden="true"> ✗</span>}
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={submitTyped} className="mt-6">
            <label htmlFor="quiz-answer" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Your answer</label>
            <div className="flex flex-wrap gap-3">
              <input id="quiz-answer" ref={inputRef} type="text" value={typed} readOnly={answered} onChange={event => setTyped(event.target.value)}
                autoComplete="off" autoCapitalize="words" autoCorrect="off" spellCheck={false}
                className="min-h-[44px] min-w-0 flex-1 basis-48 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200" />
              {!answered && (
                <>
                  <button type="submit" className={primaryButton} disabled={!typed.trim()}>Check</button>
                  <button type="button" className={secondaryButton} onClick={() => answer('', false)}>I don’t know</button>
                </>
              )}
            </div>
          </form>
        )}

        <div aria-live="polite">
          {answered && (
            <div className={`mt-6 rounded-lg border-l-4 p-4 ${result.correct ? 'border-green-600 bg-green-50 dark:bg-green-900/20' : 'border-red-600 bg-red-50 dark:bg-red-900/20'}`}>
              <p className="font-semibold text-gray-800 dark:text-gray-200">
                {result.correct ? 'Correct' : 'Not quite'}{question.mode !== 'order' && (!result.correct || question.mode === 'text') && `. The answer is ${question.map?.kind === 'find' ? answerLabel(question) : question.answer}.`}
              </p>
              {/* The ordered list above already shows every passage. */}
              {question.mode !== 'order' && <p className="mt-1 text-gray-700 dark:text-gray-300">{question.explanation}</p>}
              <QuizEraLine question={question} eras={eras} className="mt-2 text-sm text-gray-700 dark:text-gray-300" />
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {question.reference && getBibleUrl(question.reference) && (
                  <a className={textLink} href={getBibleUrl(question.reference)} target="_blank" rel="noopener noreferrer">Read {formatReference(question.reference)}</a>
                )}
                {/* A new tab keeps the quiz in progress. */}
                {question.link && <Link className={textLink} href={question.link} target="_blank">Learn more</Link>}
                {question.mode === 'text' && !result.correct && result.given && (
                  <button type="button" className={textLink}
                    onClick={() => setResults(results.map((item, i) => (i === index ? { ...item, correct: true } : item)))}>
                    Count mine as correct
                  </button>
                )}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <button type="button" className={`${textLink} min-h-[44px] text-sm`} onClick={onNearEnd && results.length > 0 ? () => onFinish(results) : onQuit}>
          {onNearEnd && results.length > 0 ? 'Finish and see results' : 'Quit quiz'}
        </button>
        {answered && (
          <button ref={nextRef} type="button" className={primaryButton} onClick={next}>{isLast && !onNearEnd ? 'See results' : 'Next question'}</button>
        )}
      </div>
    </div>
  );
}
