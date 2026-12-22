import Link from 'next/link';
import { DATE_DEBATES } from '../utils/story/debates';
import { STORY_PLACES } from '../utils/story/places';
import type { StoryData, StoryEvent } from '../utils/story/story-data';
import { chip, heading, link, muted } from './styles';
import { WhoRuled } from './StoryRulers';

/** Everything known about one event: its passage, date and why, place and people. */
export function StoryFacts({ event, data, who, onWho }: { event: StoryEvent; data: StoryData; who: string; onWho: (id: string) => void }) {
  const debate = DATE_DEBATES[event.id];
  const nearby = data.nearby[event.place];
  const rule = event.rule === undefined ? undefined : data.rules[event.rule];
  const label = `font-semibold ${muted}`;
  return (
    <>
      {event.quote && (
        <blockquote className="mb-4 max-w-[52ch] font-serif text-lg italic leading-snug sm:text-xl">
          “{event.quote.text}” <cite className="text-base not-italic">{event.quote.ref}, KJV</cite>
        </blockquote>
      )}
      <dl className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-2">
        {event.refs.length > 0 && (
          <>
            <dt className={label}>{event.book ? 'Read' : 'Sources'}</dt>
            <dd>{event.refs.map(({ label: text, url }, i) => (
              <span key={text}>{i > 0 && '; '}{url ? <a href={url} target="_blank" rel="noopener noreferrer" className={link}>{text}</a> : text}</span>
            ))}</dd>
          </>
        )}
        <dt className={label}>Date</dt>
        <dd><strong>{event.date}</strong> {!event.sure && 'Estimate. '}{event.reason?.replace(/^Estimate: /, '')}</dd>
        <dt className={label}>Place</dt>
        <dd>
          <strong>{data.places[event.place]}</strong> {STORY_PLACES[event.place]?.note}
          {event.within && (
            <span className="block">In {event.within.map((area, i) => (
              <span key={area.id}>{i > 0 && ', in '}<Link href={`/regions/${area.id}/`} prefetch={false} className={link}>{area.name}</Link></span>
            ))}</span>
          )}
          {nearby && (
            <span className={`block ${muted}`}>Nearby: {nearby.map((place, i) => (
              <span key={place.id}>{i > 0 && ', '}{place.name} ({place.miles < 1 ? 'under a mile' : `${Math.round(place.miles)} mi`})</span>
            ))}</span>
          )}
        </dd>
        {event.who.length > 0 && (
          <>
            <dt className={`${label} pt-2.5`}>People</dt>
            <dd className="flex flex-wrap gap-2">
              {event.who.map(id => <button key={id} type="button" aria-pressed={who === id} onClick={() => onWho(id)} className={chip(who === id)}>{data.people[id]}</button>)}
            </dd>
          </>
        )}
        {rule && (
          <>
            <dt className={label}>Rulers</dt>
            <dd><WhoRuled rule={rule} /></dd>
          </>
        )}
      </dl>
      {debate && (
        <div className="mt-4 rounded-lg bg-[#FBE7B5] px-4 py-3 text-[#3A2800]">
          <h3 className={`${heading} mb-1 text-lg`}>Why the date is debated</h3>
          <ul className="list-disc space-y-1 pl-5">
            {debate.map(({ claim, reason }) => <li key={claim}><strong>{claim}:</strong> {reason}</li>)}
          </ul>
        </div>
      )}
      <p className="mt-4"><Link href={`/events/${event.id}/`} prefetch={false} className={link}>Open this event’s page</Link></p>
    </>
  );
}
