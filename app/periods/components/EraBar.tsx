'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { focusRing, muted } from '../../story/styles';

export interface EraLink { slug: string; label: string; dateRange: string }

/** Every era, as on the story page, with this one marked and scrolled into view. */
export function EraBar({ eras, current, tab }: { eras: EraLink[]; current: string; tab: string }) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = bar.current;
    const here = box?.querySelector<HTMLElement>('[aria-current=page]');
    if (box && here) box.scrollLeft = here.offsetLeft - box.offsetLeft - 40;
  }, []);
  return (
    <nav ref={bar} aria-label="Eras" className="flex gap-px overflow-x-auto bg-[#E6EDF6] px-2.5 [scrollbar-width:none] dark:bg-gray-800">
      {eras.map(({ slug, label, dateRange }) => {
        const on = slug === current;
        return (
          <Link key={slug} href={`/periods/${slug}/${tab}`} prefetch={false} aria-current={on ? 'page' : undefined}
            className={`min-h-[60px] flex-none whitespace-nowrap border-b-4 px-3 py-1.5 leading-tight ${focusRing} ${
              on ? 'border-[#A52E1B] bg-white dark:border-orange-300 dark:bg-gray-900' : 'border-[#8FA5C2] hover:bg-white/60 dark:border-gray-600 dark:hover:bg-gray-700'}`}>
            <span className="block font-bold">{label}</span>
            <span className={`block text-sm ${on ? '' : muted}`}>{dateRange.replace('-', '–')}</span>
          </Link>
        );
      })}
    </nav>
  );
}
