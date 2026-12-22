import Link from 'next/link';
import { RulerStripView } from '../story/StoryRulers';
import { link, muted, rule as border } from '../story/styles';
import type { PersonRule, RegionRule } from '../utils/rulers-server';
import type { PlaceLink, ReignView, RulerStrip } from '../utils/rulers-view';

/** Places as links, joined as given. */
export const placeLinks = (list: PlaceLink[], joiner: string) => list.map((place, i) => (
  <span key={place.id}>{i > 0 && joiner}<Link href={`/regions/${place.id}/`} prefetch={false} className={link}>{place.name}</Link></span>
));

/** The title, with the power added where the title does not already name it. */
const titled = (reign: { title: string; power: string }) => (reign.title.includes(reign.power) ? reign.title : `${reign.title} (${reign.power})`);

const reignLine = (reign: ReignView & { power: string }) => (
  <li key={`${reign.id ?? reign.name}${reign.title}`}>
    {reign.id ? <Link href={`/people/${reign.id}/`} prefetch={false} className={link}>{reign.name}</Link> : <strong>{reign.name}</strong>}
    <span className={muted}>, {titled(reign)}, {reign.years}{reign.history && ', from history'}</span>
  </li>
);

/** The rulers strip of an era, in a shaded band. */
export function StripBand({ strip, at, caption }: { strip: RulerStrip; at?: number; caption?: string }) {
  return (
    <div className="-mx-4 bg-[#F3F6FA] dark:bg-gray-800 sm:mx-0 sm:rounded-lg">
      <RulerStripView strip={strip} at={at} caption={caption} />
    </div>
  );
}

/** On a person's page: the offices they held, and the rulers over the places of their events. */
export function PersonRulers({ rule }: { rule: PersonRule }) {
  if (!rule.reigned.length && !rule.under.length) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {rule.reigned.length > 0 && (
        <div>
          <h3 className="mb-1.5 font-semibold">Ruled as</h3>
          <ul className="space-y-1.5">
            {rule.reigned.map(reign => (
              <li key={`${reign.title}${reign.years}`}><strong>{titled(reign)}</strong><span className={muted}>, {reign.years}{reign.history && ', from history'}</span></li>
            ))}
          </ul>
        </div>
      )}
      {rule.under.length > 0 && (
        <div>
          <h3 className="mb-1.5 font-semibold">Who ruled where their events happened</h3>
          <ul className="space-y-1.5">{rule.under.slice(0, 12).map(reignLine)}</ul>
          {rule.under.length > 12 && <p className={`mt-1 text-sm ${muted}`}>and {rule.under.length - 12} more</p>}
        </div>
      )}
    </div>
  );
}

/** On a place's page: who held it over time. */
export function HeldBy({ rule }: { rule: RegionRule }) {
  return (
    <>
      {rule.from && <p className={`mb-2 ${muted}`}>The history of {placeLinks([rule.from], '')}, the land it lies in.</p>}
      <ol className={`border-l-2 ${border}`}>
        {rule.held.map(span => (
          <li key={`${span.powerId}${span.from}`} className="relative pb-3 pl-4">
            <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-[#123A6D] dark:bg-blue-300" />
            <span className={`mr-2 text-sm tabular-nums ${muted}`}>{span.years}</span>
            <strong>{span.power}</strong>
            {span.history && <span className={`text-sm ${muted}`}> (from history)</span>}
            {span.note && <span className={`block text-sm ${muted}`}>{span.note}</span>}
          </li>
        ))}
      </ol>
    </>
  );
}
