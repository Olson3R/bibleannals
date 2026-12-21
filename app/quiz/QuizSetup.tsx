'use client';

import { useMemo, useState } from 'react';
import { buildQuiz } from '../utils/quiz/session';
import { ENDLESS, MAX_QUIZ_COUNT, QUIZ_COUNTS, QUIZ_TOPICS } from '../utils/quiz/types';
import type { QuizFormat, QuizQuestion, QuizSettings, QuizTopic } from '../utils/quiz/types';
import { card, primaryButton, secondaryButton, textLink, toggle } from './styles';

export interface QuizEra {
  slug: string;
  name: string;
  dateRange: string;
}

const FORMATS: { id: QuizFormat; label: string; description: string }[] = [
  { id: 'choice', label: 'Multiple choice', description: 'Pick from four answers' },
  { id: 'text', label: 'Type the answer', description: 'Small typos are fine' },
  { id: 'mixed', label: 'Mixed', description: 'A bit of both' },
];

const ERA_GROUPS = [
  { label: 'Old Testament', first: 'creation-pre-flood-era' },
  { label: 'New Testament', first: 'new-testament-era' },
  { label: 'Church history', first: 'early-church-fathers' },
];

function groupEras(eras: QuizEra[]) {
  const starts = ERA_GROUPS.map(group => eras.findIndex(era => era.slug === group.first));
  return ERA_GROUPS.map((group, i) => ({ label: group.label, eras: eras.slice(starts[i], starts[i + 1]) }));
}

const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter(other => other !== item) : [...list, item]);

export function QuizSetup({ pool, eras, settings, isShared, onChange, onStart, onPrint }: {
  pool: QuizQuestion[];
  eras: QuizEra[];
  settings: QuizSettings;
  isShared: boolean;
  onChange: (settings: QuizSettings) => void;
  onStart: () => void;
  onPrint: () => void;
}) {
  // A trial run gives the true length, after the rules against repeats are applied.
  const available = useMemo(() => buildQuiz(pool, settings, 1).length, [pool, settings]);
  const endless = settings.count === ENDLESS;
  /** What is being typed in the count box, which may briefly be empty or out of range. */
  const [typedCount, setTypedCount] = useState<string | null>(null);
  const setCount = (count: number) => {
    setTypedCount(null);
    onChange({ ...settings, count });
  };
  const typeCount = (text: string) => {
    setTypedCount(text);
    const count = Number(text);
    if (Number.isInteger(count) && count >= 1 && count <= MAX_QUIZ_COUNT) onChange({ ...settings, count });
  };
  const hasTextQuestions = (topic: QuizTopic) => pool.some(question => question.topic === topic && question.allowText);
  const heading = 'mb-3 text-lg font-semibold text-gray-800 dark:text-gray-200';

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Bible Quiz</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        {isShared
          ? 'Someone shared this quiz with you. Start it to get the same questions, or change anything to make your own.'
          : 'Choose what to be asked about, then see how you do.'}
      </p>

      <div className={`${card} mt-6 space-y-8`}>
        <section aria-labelledby="quiz-topics">
          <h2 id="quiz-topics" className={heading}>Topics</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {QUIZ_TOPICS.map(topic => {
              const unavailable = settings.format === 'text' && !hasTextQuestions(topic.id);
              const selected = settings.topics.includes(topic.id) && !unavailable;
              return (
                <button key={topic.id} type="button" aria-pressed={selected} disabled={unavailable} className={toggle(selected)}
                  onClick={() => onChange({ ...settings, topics: toggled(settings.topics, topic.id) })}>
                  <span className="block font-medium">{topic.label}</span>
                  <span className="block text-xs opacity-80">{unavailable ? 'Not for typed answers' : topic.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="quiz-format">
          <h2 id="quiz-format" className={heading}>Answer style</h2>
          <div className="grid gap-2 sm:grid-cols-3">
            {FORMATS.map(format => (
              <button key={format.id} type="button" aria-pressed={settings.format === format.id} className={toggle(settings.format === format.id)}
                onClick={() => onChange({ ...settings, format: format.id })}>
                <span className="block font-medium">{format.label}</span>
                <span className="block text-xs opacity-80">{format.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="quiz-count">
          <h2 id="quiz-count" className={heading}>Number of questions</h2>
          <div className="flex flex-wrap gap-2">
            {QUIZ_COUNTS.map(count => (
              <button key={count} type="button" aria-pressed={settings.count === count} className={`${toggle(settings.count === count)} min-w-[56px] !text-center font-medium`}
                onClick={() => setCount(count)}>
                {count}
              </button>
            ))}
            <button type="button" aria-pressed={endless} className={`${toggle(endless)} font-medium`} onClick={() => setCount(ENDLESS)}>Endless</button>
            <label className="flex min-h-[44px] items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span>or enter 1 to {MAX_QUIZ_COUNT}</span>
              <input type="number" inputMode="numeric" min={1} max={MAX_QUIZ_COUNT} value={typedCount ?? (endless ? '' : settings.count)}
                onChange={event => typeCount(event.target.value)} onBlur={() => setTypedCount(null)}
                className="min-h-[44px] w-20 rounded-lg border border-gray-300 bg-white px-3 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200" />
            </label>
          </div>
          {endless && <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Questions keep coming until you choose to finish.</p>}
        </section>

        <section aria-labelledby="quiz-eras">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="quiz-eras" className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              Eras <span className="text-sm font-normal text-gray-500 dark:text-gray-400">{settings.eras.length === 0 ? 'All included' : `${settings.eras.length} chosen`}</span>
            </h2>
            {settings.eras.length > 0 && (
              <button type="button" className={`${textLink} text-sm`} onClick={() => onChange({ ...settings, eras: [] })}>Include all</button>
            )}
          </div>
          <div className="space-y-4">
            {groupEras(eras).map(group => {
              const slugs = group.eras.map(era => era.slug);
              const allSelected = slugs.every(slug => settings.eras.includes(slug));
              const others = settings.eras.filter(slug => !slugs.includes(slug));
              return (
                <div key={group.label} role="group" aria-label={group.label}>
                  <div className="mb-2 flex items-baseline gap-3">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">{group.label}</h3>
                    <button type="button" className={`${textLink} text-sm`} aria-label={`${allSelected ? 'Clear' : 'Select all'} ${group.label}`}
                      onClick={() => onChange({ ...settings, eras: allSelected ? others : [...others, ...slugs] })}>
                      {allSelected ? 'Clear' : 'Select all'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.eras.map(era => {
                      const selected = settings.eras.includes(era.slug);
                      return (
                        <button key={era.slug} type="button" title={era.dateRange} aria-pressed={selected} className={toggle(selected)}
                          onClick={() => onChange({ ...settings, eras: toggled(settings.eras, era.slug) })}>
                          {era.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-4 border-t border-gray-200 bg-gray-50 py-4 dark:border-gray-700 dark:bg-gray-900">
        <button type="button" className={primaryButton} disabled={available === 0} onClick={onStart}>Start quiz</button>
        <button type="button" className={secondaryButton} disabled={available === 0 || endless} onClick={onPrint}>Print quiz</button>
        <p className="text-sm text-gray-600 dark:text-gray-400" role="status">
          {available === 0
            ? 'No questions match. Choose another topic, era or answer style.'
            : endless
              ? 'Endless. Choose a number to print instead.'
              : available < settings.count
              ? `Only ${available} ${available === 1 ? 'question fits' : 'questions fit'} these choices.`
              : `${available} questions`}
        </p>
      </div>
    </div>
  );
}
