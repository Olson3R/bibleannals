import Link from 'next/link';
import type { ReactNode } from 'react';
import { focusRing, heading } from '../../story/styles';

export interface DetailAction { href: string; label: string }

/**
 * The frame of an event, person or place page: the story's blue header with what the page is
 * about, then the main column and a column of facts beside it.
 */
export function DetailShell({ kind, name, lead, actions, facts, children }: {
  /** Such as "Event · 30 AD". */
  kind: string;
  name: string;
  lead?: ReactNode;
  actions: DetailAction[];
  facts?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[#14243B] dark:bg-gray-900 dark:text-gray-100">
      <header className="bg-[#123A6D] px-4 py-5 text-white md:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold text-[#D5E2F2]">{kind}</p>
          <h1 className={`${heading} mt-1 text-3xl md:text-4xl`}>{name}</h1>
          {lead && <div className="mt-2 max-w-[64ch] text-lg text-[#E6EDF6]">{lead}</div>}
          {actions.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-2">
              {actions.map(({ href, label }, i) => (
                <Link key={href} href={href} prefetch={false}
                  className={`inline-flex min-h-[44px] items-center rounded-md border-2 px-5 font-semibold ${focusRing} ${i === 0 ? 'border-white bg-white text-[#123A6D] hover:bg-[#E6EDF6]' : 'border-white/70 text-white hover:bg-white/10'}`}>
                  {label}
                </Link>
              ))}
            </p>
          )}
        </div>
      </header>
      <div className={`mx-auto max-w-5xl px-4 pb-12 pt-6 md:px-8 ${facts ? 'md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-x-10' : ''}`}>
        {facts && <aside aria-label="Facts" className="mb-8 md:order-2 md:mb-0">{facts}</aside>}
        <div className="min-w-0 space-y-10 md:order-1">{children}</div>
      </div>
    </div>
  );
}

/** A titled part of the main column. */
export function Section({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={`${heading} mb-3 text-2xl`}>{title}</h2>
      {children}
    </section>
  );
}

/** Label and value pairs, as in the story's event details. */
export function Facts({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-lg bg-[#F3F6FA] p-4 dark:bg-gray-800">{children}</dl>;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="font-semibold text-[#45566E] dark:text-gray-400">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </>
  );
}
