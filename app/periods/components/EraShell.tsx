import Link from 'next/link';
import type { ReactNode } from 'react';
import { getTimelinePeriods } from '../../utils/data-loader';
import { ERA_LABELS } from '../../utils/story/chapters';
import type { Era } from '../../utils/story/era-data';
import { focusRing, heading, link, muted, rule } from '../../story/styles';
import { EraBar } from './EraBar';

export const TABS = [
  { path: '', label: 'Overview' },
  { path: 'events/', label: 'Events' },
  { path: 'people/', label: 'People' },
  { path: 'regions/', label: 'Places' },
] as const;
export type EraTab = (typeof TABS)[number]['path'];

/** The frame of every era page: its name and dates, every era, and the four views of it. */
export function EraShell({ era, tab, children }: { era: Era; tab: EraTab; children: ReactNode }) {
  const { period, events, people, places } = era;
  const counts: Record<EraTab, number | undefined> = { '': undefined, 'events/': events.length, 'people/': people.length, 'regions/': places.length };
  const eras = getTimelinePeriods().map(({ slug, dateRange }) => ({ slug, dateRange, label: ERA_LABELS[slug] ?? slug }));
  return (
    <div className="min-h-screen bg-white text-[#14243B] dark:bg-gray-900 dark:text-gray-100">
      <header className="bg-[#123A6D] px-4 py-5 text-white md:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold text-[#D5E2F2]">Era · {period.dateRange.replace('-', '–')}</p>
          <h1 className={`${heading} mt-1 text-3xl md:text-4xl`}>{period.name}</h1>
          <p className="mt-2 max-w-[64ch] text-lg text-[#E6EDF6]">{period.description}.</p>
          {events.length > 0 && (
            <p className="mt-4">
              <Link href={`/#${events[0].id}`} prefetch={false} className={`inline-flex min-h-[44px] items-center rounded-md bg-white px-5 font-semibold text-[#123A6D] hover:bg-[#E6EDF6] ${focusRing}`}>
                Read this era in the story
              </Link>
            </p>
          )}
        </div>
      </header>
      <EraBar eras={eras} current={period.slug} tab={tab} />
      <nav aria-label={`${period.name} views`} className={`border-b ${rule}`}>
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 md:px-6">
          {TABS.map(({ path, label }) => {
            const on = path === tab;
            return (
              <Link key={path} href={`/periods/${period.slug}/${path}`} prefetch={false} aria-current={on ? 'page' : undefined}
                className={`flex min-h-[48px] flex-none items-center border-b-4 px-3 font-semibold ${focusRing} ${on ? 'border-[#123A6D] text-[#123A6D] dark:border-blue-300 dark:text-blue-200' : `border-transparent ${muted} hover:text-[#14243B] dark:hover:text-white`}`}>
                {label}{counts[path] !== undefined && <span className="ml-1.5 text-sm font-normal">{counts[path]}</span>}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="mx-auto max-w-5xl px-4 pb-12 pt-6 md:px-8">
        {children}
        <nav aria-label="Next and previous era" className={`mt-12 flex flex-wrap justify-between gap-3 border-t pt-5 ${rule}`}>
          {era.previous ? <Link href={`/periods/${era.previous.slug}/${tab}`} prefetch={false} className={link}>← {era.previous.name}</Link> : <span />}
          {era.next && <Link href={`/periods/${era.next.slug}/${tab}`} prefetch={false} className={link}>{era.next.name} →</Link>}
        </nav>
      </div>
    </div>
  );
}

/** The few lines shown when an era has nothing of a kind. */
export function Empty({ era, what }: { era: Era; what: string }) {
  return (
    <p className={muted}>
      The story has no {what} for this era yet.{' '}
      {era.next && <Link href={`/periods/${era.next.slug}/`} prefetch={false} className={link}>Go on to {era.next.name}</Link>}
    </p>
  );
}

