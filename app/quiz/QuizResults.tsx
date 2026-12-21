'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { QUIZ_TOPICS } from '../utils/quiz/types';
import type { QuizResult } from './QuizPlay';
import { QuizEraLine } from './QuizEraLine';
import { QuizMap } from './QuizMap';
import { QuizPassage } from './QuizPassage';
import type { QuizEra } from './QuizSetup';
import { card, primaryButton, secondaryButton, textLink } from './styles';

export function QuizResults({ results, eras, onNewQuiz, onRetryMissed, onChangeSettings, onPrint }: {
  results: QuizResult[];
  eras: QuizEra[];
  onNewQuiz: () => void;
  onRetryMissed: () => void;
  onChangeSettings: () => void;
  onPrint: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => headingRef.current?.focus(), []);

  const correct = results.filter(result => result.correct).length;
  const missed = results.filter(result => !result.correct);
  const topics = QUIZ_TOPICS
    .map(topic => {
      const own = results.filter(result => result.question.topic === topic.id);
      return { ...topic, total: own.length, correct: own.filter(result => result.correct).length };
    })
    .filter(topic => topic.total > 0);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus('Link copied. It opens this quiz with the same questions.');
    } catch {
      setCopyStatus('Copying was blocked. You can copy the address from your browser instead.');
    }
  };

  return (
    <div>
      <div className={card}>
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-gray-800 focus:outline-none dark:text-gray-200">
          You got {correct} of {results.length} right
        </h1>
        <ul className="mt-5 space-y-3">
          {topics.map(topic => (
            <li key={topic.id}>
              <div className="flex justify-between text-sm text-gray-700 dark:text-gray-300">
                <span>{topic.label}</span>
                <span>{topic.correct} of {topic.total}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700" aria-hidden="true">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${(topic.correct / topic.total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={primaryButton} onClick={onNewQuiz}>New quiz</button>
          {missed.length > 0 && <button type="button" className={secondaryButton} onClick={onRetryMissed}>Retry missed</button>}
          <button type="button" className={secondaryButton} onClick={onChangeSettings}>Change settings</button>
          <button type="button" className={secondaryButton} onClick={copyLink}>Copy quiz link</button>
          <button type="button" className={secondaryButton} onClick={onPrint}>Print these questions</button>
        </div>
        <p role="status" className="mt-3 text-sm text-gray-600 dark:text-gray-400">{copyStatus}</p>
      </div>

      {missed.length > 0 && (
        <section className={`${card} mt-6`} aria-labelledby="quiz-missed">
          <h2 id="quiz-missed" className="text-lg font-semibold text-gray-800 dark:text-gray-200">Worth another look</h2>
          <ul className="mt-2 divide-y divide-gray-200 dark:divide-gray-700">
            {missed.map(({ question, given }, index) => (
              <li key={index} className="py-4 text-gray-700 dark:text-gray-300">
                <p className="font-medium text-gray-800 dark:text-gray-200">{question.prompt}</p>
                <QuizPassage question={question} className="mt-1" />
                <QuizMap question={question} answered />
                <p className="mt-2">
                  <span className="font-medium">{question.answer}</span>
                  <span className="text-gray-500 dark:text-gray-400"> · {given ? `you said ${given}` : 'skipped'}</span>
                </p>
                <QuizEraLine question={question} eras={eras} className="mt-1 text-sm" />
                {question.link && <Link href={question.link} className={`${textLink} text-sm`}>Learn more</Link>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
