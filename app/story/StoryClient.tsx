'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORY_CHAPTERS, ERA_LABELS } from '../utils/story/chapters';
import { STORY_PLACES, type StoryView } from '../utils/story/places';
import type { StoryData, StoryEra, StoryEvent } from '../utils/story/story-data';
import { filterStory, groupByBook, groupByChapter } from '../utils/story/story-search';
import { StoryFacts } from './StoryFacts';
import { StoryMap } from './StoryMap';
import { StoryRow } from './StoryRow';
import { RulerStripView } from './StoryRulers';
import { chip, focusRing, heading, link, muted, primaryButton, rule, secondaryButton } from './styles';

const VIEWS = ['Story', 'Map', 'By book'] as const;
const TITLES = STORY_CHAPTERS.map(chapter => chapter.title);
const JOURNEY_ERA = 'wilderness-conquest';
const NAV_HEIGHT = 64;
const eraOf = (event: StoryEvent) => STORY_CHAPTERS[event.chapter].era;

export function StoryClient({ data, eras }: { data: StoryData; eras: StoryEra[] }) {
  const { events, people, places } = data;
  const [selectedId, setSelectedId] = useState(events[0].id);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<(typeof VIEWS)[number]>('Story');
  const [who, setWho] = useState('');
  const [query, setQuery] = useState('');
  /** Goes up whenever the list should scroll to the chosen event. */
  const [jump, setJump] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const eraBar = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);

  const filtered = Boolean(who || query.trim());
  const found = useMemo(() => filterStory(data, { who, query }), [data, who, query]);
  // If a filter drops the chosen event, show the first one that matches.
  const selected = found.find(event => event.id === selectedId) ?? found[0] ?? events.find(event => event.id === selectedId)!;
  const era = eraOf(selected);
  const groups = useMemo(() => (view === 'By book' ? groupByBook(found) : groupByChapter(found, TITLES)), [found, view]);
  const ordered = useMemo(() => groups.flatMap(group => group.events), [groups]);
  const position = ordered.indexOf(selected);

  const go = useCallback((event: StoryEvent) => {
    setSelectedId(event.id);
    setOpen(true);
    setJump(count => count + 1);
    // Keeps the address in step, so the event can be shared or come back to.
    window.history.replaceState(null, '', `#${event.id}`);
  }, []);

  const latest = useRef({ id: selected.id, open });
  latest.current = { id: selected.id, open };
  const pickRow = useCallback((event: StoryEvent) => {
    if (latest.current.open && latest.current.id === event.id) setOpen(false);
    else go(event);
  }, [go]);

  const pickWho = (id: string) => {
    setWho(who === id ? '' : id);
    setQuery('');
    setJump(count => count + 1);
  };
  const clear = () => {
    setSelectedId(selected.id);
    setWho('');
    setQuery('');
    setJump(count => count + 1);
  };
  const pickView = (name: typeof view) => {
    setView(name);
    // Nobody has moved from the start of the story yet, so there is nothing to scroll back to.
    if (open || selected !== events[0]) setJump(count => count + 1);
  };
  const pickEra = (slug: string) => {
    setWho('');
    setQuery('');
    go(events.find(event => eraOf(event) === slug)!);
    setOpen(false);
  };

  useEffect(() => {
    const followAddress = () => {
      // Links to the old timeline arrive here: #period-… opens that era, and its filters are dropped.
      const { search, hash } = window.location;
      const era = hash.match(/^#period-(.+)$/);
      if (era || /[?&](view|minYear|maxYear|minEra|maxEra)=/.test(search)) {
        const first = era && events.find(event => eraOf(event) === era[1]);
        window.history.replaceState(null, '', era ? `/${first ? `#${first.id}` : ''}` : `/${hash}`);
        if (first) {
          setSelectedId(first.id);
          setJump(count => count + 1);
        }
        if (era) return;
      }
      const linked = events.find(event => event.id === hash.slice(1));
      if (!linked) return;
      setSelectedId(linked.id);
      setOpen(true);
      setJump(count => count + 1);
    };
    followAddress();
    window.addEventListener('hashchange', followAddress);
    return () => window.removeEventListener('hashchange', followAddress);
  }, [events]);

  useEffect(() => {
    const bar = eraBar.current;
    const button = bar?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (bar && button) bar.scrollLeft = button.offsetLeft - bar.offsetLeft - 40;
  }, [era]);

  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-event="${latest.current.id}"]`);
    if (!jump || !box || !row) return;
    const top = row.getBoundingClientRect().top;
    if (getComputedStyle(box).overflowY === 'auto') {
      const inside = top - box.getBoundingClientRect().top;
      if (inside < 60 || inside > box.clientHeight - 100) box.scrollTop += inside - 100;
    } else {
      // On a phone the page itself scrolls, under the site's bar, the eras, and the map if it is pinned.
      const pinned = side.current?.offsetHeight ?? 0;
      const clear = NAV_HEIGHT + (eraBar.current?.offsetHeight ?? 0) + (pinned || 44);
      window.scrollBy(0, top - clear);
    }
    // Previous and Next move with the details on a phone, which would drop the keyboard focus.
    if (document.activeElement === document.body) row.focus({ preventScroll: true });
  }, [jump, view]);

  const cast = useMemo(() => {
    const seen = new Map<string, number>();
    events.filter(event => eraOf(event) === era).forEach(event => event.who.forEach(id => seen.set(id, (seen.get(id) ?? 0) + 1)));
    seen.delete('GOD_FATHER');
    const top = Array.from(seen).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id);
    return who && !top.includes(who) ? [who, ...top.slice(0, 4)] : top;
  }, [events, era, who]);

  // Events without a place on a map keep the map of the last event that had one.
  const mapView: StoryView = useMemo(() => {
    const index = events.indexOf(selected);
    const known = [...events.slice(0, index + 1).reverse(), ...events.slice(index)].find(event => STORY_PLACES[event.place]?.view);
    return STORY_PLACES[known?.place ?? 'CANAAN'].view!;
  }, [events, selected]);
  const nearby = useMemo(() => found.filter(event => eraOf(event) === era), [found, era]);
  const travelled = era === JOURNEY_ERA ? events.slice(events.findIndex(event => eraOf(event) === era), events.indexOf(selected) + 1) : undefined;
  const strip = (event: StoryEvent) => event.strip && data.strips[event.strip]
    ? <RulerStripView strip={data.strips[event.strip]} at={event.year} />
    : null;
  const map = <StoryMap view={mapView} events={nearby} places={places} selected={selected} travelled={travelled} onPick={go} />;
  const step = (by: number, label: string, style: string) => (
    <button type="button" disabled={!ordered[position + by]} onClick={() => go(ordered[position + by])} className={style}>{label}</button>
  );

  const wide = view === 'Map';
  let lastEra = '';
  return (
    <div className="flex scroll-mt-16 flex-col bg-white text-[#14243B] dark:bg-gray-900 dark:text-gray-100 md:h-[calc(100dvh-4rem)] md:min-h-[560px]">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-1.5 bg-[#123A6D] px-4 py-2 text-white md:px-5 md:py-3">
        <h1 className={`${heading} text-xl md:text-2xl`}>The <span className="sr-only md:not-sr-only">Bible </span>story</h1>
        <input type="search" value={query} onChange={change => { setQuery(change.target.value); if (list.current) list.current.scrollTop = 0; }}
          aria-label="Search the story" placeholder="Name, place or passage"
          className="h-11 min-w-0 flex-1 rounded-md bg-white px-3 text-base text-[#14243B] placeholder:text-[#5B6B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 md:basis-64" />
        <div role="group" aria-label="View" className="flex w-full gap-1 md:w-auto">
          {VIEWS.map(name => (
            <button key={name} type="button" aria-pressed={view === name} onClick={() => pickView(name)}
              className={`min-h-[44px] rounded-md px-4 font-semibold ${focusRing} ${view === name ? 'bg-white text-[#123A6D]' : 'text-white hover:bg-white/10'}`}>{name}</button>
          ))}
        </div>
      </header>

      <div ref={eraBar} role="group" aria-label="Era" className="sticky top-16 z-20 flex flex-none gap-px overflow-x-auto bg-[#E6EDF6] px-2.5 [scrollbar-width:none] dark:bg-gray-800 md:static">
        {eras.map(({ slug, dateRange }) => {
          const on = slug === era;
          const told = events.some(event => eraOf(event) === slug);
          return (
            <button key={slug} type="button" aria-pressed={on} disabled={!told} onClick={() => pickEra(slug)} title={told ? undefined : 'No events here yet'}
              className={`min-h-[60px] flex-none whitespace-nowrap border-b-4 px-3 py-1.5 text-left leading-tight ${focusRing} ${
                on ? 'border-[#A52E1B] bg-white dark:border-orange-300 dark:bg-gray-900' : told ? 'border-[#8FA5C2] hover:bg-white/60 dark:border-gray-600 dark:hover:bg-gray-700' : `border-transparent ${muted}`}`}>
              <span className="block font-bold">{ERA_LABELS[slug]}</span>
              <span className="block text-sm">{dateRange.replace('-', '–')}</span>
            </button>
          );
        })}
      </div>

      <div className={`flex flex-col md:grid md:min-h-0 md:flex-1 ${wide ? 'md:grid-cols-[minmax(340px,30fr)_minmax(0,70fr)]' : 'md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]'}`}>
        <div className="md:flex md:min-h-0 md:flex-col">
          <div className={`border-b px-4 md:px-5 md:pb-2 md:pt-3 ${rule} ${filtered ? 'py-2' : 'hidden md:block'}`}>
            <div role="group" aria-label="Show one person" className="hidden gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:flex">
              {cast.map(id => <button key={id} type="button" aria-pressed={who === id} onClick={() => pickWho(id)} className={chip(who === id)}>{people[id]}</button>)}
            </div>
            <p role="status" className={muted}>
              {found.length} {found.length === 1 ? 'event' : 'events'}{who && ` with ${people[who]}`}{query.trim() && ` matching “${query.trim()}”`}
              {filtered && <button type="button" onClick={clear} className={`ml-3 min-h-[44px] md:min-h-0 ${link}`}>Show all</button>}
            </p>
          </div>

          <div ref={list} className="relative md:min-h-0 md:flex-1 md:overflow-y-auto">
            {groups.map(group => {
              const groupEra = group.chapter === undefined ? undefined : eras.find(({ slug }) => slug === STORY_CHAPTERS[group.chapter!].era);
              const newEra = groupEra && groupEra.slug !== lastEra;
              if (groupEra) lastEra = groupEra.slug;
              return (
                <section key={group.title} aria-label={group.title}>
                  {newEra && (
                    <p className={`px-4 pt-6 text-sm font-semibold md:px-5 ${muted}`}>
                      <Link href={`/periods/${groupEra.slug}/`} prefetch={false} className="hover:underline">{groupEra.name}, {groupEra.dateRange.replace('-', '–')}</Link>
                    </p>
                  )}
                  <h2 className={`${heading} z-10 bg-white px-4 pb-1.5 pt-2.5 text-xl text-[#123A6D] dark:bg-gray-900 dark:text-blue-200 md:sticky md:top-0 md:px-5 ${wide ? '' : 'sticky top-[124px]'}`}>{group.title}</h2>
                  <ol>
                    {group.events.map((event, i) => {
                      const current = event.id === selected.id;
                      return (
                        <StoryRow key={event.id} event={event} place={places[event.place]} selected={current} onPick={pickRow}
                          showDate={event.date !== group.events[i - 1]?.date}>
                          {current && open && (
                            <div className="bg-[#F3F6FA] px-4 pb-5 pt-4 dark:bg-gray-800 md:hidden">
                              <StoryFacts event={event} data={data} who={who} onWho={pickWho} />
                              {!wide && <div className="mt-4">{map}</div>}
                              {strip(event) && <div className="-mx-4 mt-2">{strip(event)}</div>}
                              <div className="mt-4 grid grid-cols-2 gap-2.5">
                                {step(-1, 'Previous', secondaryButton)}
                                {step(1, 'Next', primaryButton)}
                              </div>
                            </div>
                          )}
                        </StoryRow>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
            {found.length === 0 && <p className="px-4 py-4 md:px-5">No events match. Try a place such as Sinai, or a passage such as Exodus 14.</p>}
            <p className={`hidden px-5 pb-7 pt-5 text-sm md:block ${muted}`}>A filled dot is a date worked out from the Bible or known from history. A hollow dot is an estimate.</p>
          </div>
        </div>

        <aside ref={side} aria-label="Map and event details"
          className={`bg-[#F3F6FA] dark:bg-gray-800 md:static md:order-none md:block md:min-h-0 md:overflow-y-auto ${wide ? 'sticky top-[124px] z-[15] -order-1' : 'hidden'}`}>
          {map}
          <div className="hidden border-b border-[#C9D5E4] dark:border-gray-700 md:block">{strip(selected)}</div>
          <div className="hidden px-5 pb-6 pt-4 md:block">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2 className={`${heading} flex-1 basis-64 text-2xl leading-tight lg:text-3xl`}>{selected.name}</h2>
              <div className="flex gap-2">
                {step(-1, 'Previous', secondaryButton)}
                {step(1, 'Next', primaryButton)}
              </div>
            </div>
            <p className="mb-3 mt-2 max-w-[64ch] text-lg">{selected.text}</p>
            <StoryFacts event={selected} data={data} who={who} onWho={pickWho} />
          </div>
        </aside>
      </div>
    </div>
  );
}
