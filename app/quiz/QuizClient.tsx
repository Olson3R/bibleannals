'use client';

import { useEffect, useMemo, useState } from 'react';
import { decodePool, type EncodedPool } from '../utils/quiz/pool-encoding';
import { buildQuiz, createRandom, extendQuiz, prepareQuestions, settingsFromParams, settingsToParams, shuffle } from '../utils/quiz/session';
import { DEFAULT_QUIZ_SETTINGS, ENDLESS } from '../utils/quiz/types';
import type { PreparedQuestion, QuizSettings } from '../utils/quiz/types';
import { QuizPlay, type QuizResult } from './QuizPlay';
import { QuizPrint } from './QuizPrint';
import { QuizResults } from './QuizResults';
import { QuizSetup, type QuizEra } from './QuizSetup';

type Stage = 'setup' | 'play' | 'results' | 'print';

const newSeed = () => Math.floor(Math.random() * 1_000_000_000);

export function QuizClient({ encodedPool, knownNames, eras }: {
  encodedPool: EncodedPool;
  knownNames: string[];
  eras: QuizEra[];
}) {
  const pool = useMemo(() => decodePool(encodedPool), [encodedPool]);
  const [stage, setStage] = useState<Stage>('setup');
  const [settings, setSettings] = useState<QuizSettings>(DEFAULT_QUIZ_SETTINGS);
  /** Seed from a shared link, used once so the visitor gets the quiz they were sent. */
  const [sharedSeed, setSharedSeed] = useState<number | null>(null);
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [results, setResults] = useState<QuizResult[]>([]);
  /** Seed of an endless quiz in progress; null when the quiz has a fixed length. */
  const [endlessSeed, setEndlessSeed] = useState<number | null>(null);
  /** What the print page shows, and where its Back button leads. */
  const [sheet, setSheet] = useState<{ questions: PreparedQuestion[]; link?: string; from: Stage }>({ questions: [], from: 'setup' });
  /** Changes with every quiz so the play screen always starts fresh. */
  const [round, setRound] = useState(0);

  // Read the link after hydration: the exported page is the same for every visitor.
  useEffect(() => {
    const fromLink = settingsFromParams(new URLSearchParams(window.location.search), eras.map(era => era.slug));
    setSettings(fromLink.settings);
    setSharedSeed(fromLink.seed);
  }, [eras]);

  const play = (next: PreparedQuestion[]) => {
    setQuestions(next);
    setRound(current => current + 1);
    setStage('play');
    window.scrollTo({ top: 0 });
  };

  const start = () => {
    const seed = sharedSeed ?? newSeed();
    setSharedSeed(null);
    setEndlessSeed(settings.count === ENDLESS ? seed : null);
    window.history.replaceState(null, '', `?${settingsToParams(settings, seed)}`);
    play(buildQuiz(pool, settings, seed));
  };

  const showSheet = (next: typeof sheet) => {
    setSheet(next);
    setStage('print');
    window.scrollTo({ top: 0 });
  };

  const printNew = () => {
    const seed = sharedSeed ?? newSeed();
    const link = `${window.location.origin}${window.location.pathname}?${settingsToParams(settings, seed)}`;
    showSheet({ questions: buildQuiz(pool, settings, seed), link, from: 'setup' });
  };

  const retryMissed = () => {
    const random = createRandom(newSeed());
    const missed = results.filter(result => !result.correct).map(result => result.question);
    setEndlessSeed(null);
    play(prepareQuestions(shuffle(missed, random), settings.format, random));
  };

  const changeSettings = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setStage('setup');
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 print:min-h-0 print:bg-white">
      <div className="mx-auto max-w-3xl px-4 py-8 print:max-w-none print:p-0">
        {stage === 'setup' && (
          <QuizSetup
            pool={pool}
            eras={eras}
            settings={settings}
            isShared={sharedSeed !== null}
            onChange={next => {
              setSettings(next);
              setSharedSeed(null);
            }}
            onStart={start}
            onPrint={printNew}
          />
        )}
        {stage === 'play' && (
          <QuizPlay
            key={round}
            questions={questions}
            knownNames={knownNames}
            eras={eras}
            onNearEnd={endlessSeed === null ? undefined : () => setQuestions(extendQuiz(questions, pool, settings, endlessSeed))}
            onQuit={changeSettings}
            onFinish={finished => {
              setResults(finished);
              setStage('results');
              window.scrollTo({ top: 0 });
            }}
          />
        )}
        {stage === 'results' && (
          <QuizResults
            results={results}
            eras={eras}
            onNewQuiz={start}
            onRetryMissed={retryMissed}
            onChangeSettings={changeSettings}
            onPrint={() => showSheet({ questions: results.map(result => result.question), from: 'results' })}
          />
        )}
        {stage === 'print' && (
          <QuizPrint questions={sheet.questions} link={sheet.link} onBack={() => setStage(sheet.from)} />
        )}
      </div>
    </div>
  );
}
