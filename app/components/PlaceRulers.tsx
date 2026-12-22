import Link from 'next/link';
import { RulerStripView, WhoRuled } from '../story/StoryRulers';
import type { PersonRule, PlaceRule, RegionRule } from '../utils/rulers-server';
import type { PlaceLink } from '../utils/rulers-view';

/** Who ruled a place at a date, with the rulers strip of that era. Shows nothing where none is recorded. */
export function PlaceRulers({ place, heading }: { place: PlaceRule; heading: string }) {
  if (!place.rule && !place.strip) return null;
  return (
    <section aria-label={heading}>
      <span className="font-semibold text-gray-600 dark:text-gray-400">{heading}:</span>
      {place.rule && <div className="mt-2 text-gray-800 dark:text-gray-200"><WhoRuled rule={place.rule} /></div>}
      {place.strip && (
        <div className="-mx-4 mt-3 rounded-lg bg-[#F3F6FA] dark:bg-gray-900 md:mx-0">
          <RulerStripView strip={place.strip} at={place.year} />
        </div>
      )}
    </section>
  );
}

const label = 'font-semibold text-gray-600 dark:text-gray-400';
const linkStyle = 'font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300';
const quiet = 'text-gray-600 dark:text-gray-400';

const places = (list: PlaceLink[], joiner: string) => list.map((place, i) => (
  <span key={place.id}>{i > 0 && joiner}<Link href={`/regions/${place.id}/`} prefetch={false} className={linkStyle}>{place.name}</Link></span>
));

/** The title, with the power added where the title does not already name it. */
const titled = (reign: { title: string; power: string }) => (reign.title.includes(reign.power) ? reign.title : `${reign.title} (${reign.power})`);

const reignLine = (reign: PersonRule['under'][number]) => (
  <li key={`${reign.id ?? reign.name}${reign.title}`}>
    {reign.id ? <Link href={`/people/${reign.id}/`} prefetch={false} className={linkStyle}>{reign.name}</Link> : <strong>{reign.name}</strong>}
    <span className={quiet}>, {titled(reign)}, {reign.years}{reign.history && ', from history'}</span>
  </li>
);

/** On a person's page: the offices they held, and the rulers over the places of their events. */
export function PersonRulers({ rule }: { rule: PersonRule }) {
  if (!rule.reigned.length && !rule.under.length) return null;
  return (
    <section aria-labelledby="person-rulers" className="mt-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <h2 id="person-rulers" className="mb-4 text-xl font-bold text-gray-800 dark:text-gray-200">Rulers and powers</h2>
      <div className="grid grid-cols-1 gap-6 text-gray-800 dark:text-gray-200 md:grid-cols-2">
        {rule.reigned.length > 0 && (
          <div>
            <h3 className={`${label} mb-2`}>Ruled as</h3>
            <ul className="space-y-1.5">
              {rule.reigned.map(reign => (
                <li key={`${reign.title}${reign.years}`}><strong>{titled(reign)}</strong><span className={quiet}>, {reign.years}{reign.history && ', from history'}</span></li>
              ))}
            </ul>
          </div>
        )}
        {rule.under.length > 0 && (
          <div>
            <h3 className={`${label} mb-2`}>Who ruled where their events happened</h3>
            <ul className="space-y-1.5">{rule.under.slice(0, 12).map(reignLine)}</ul>
            {rule.under.length > 12 && <p className={`mt-1 text-sm ${quiet}`}>and {rule.under.length - 12} more</p>}
          </div>
        )}
      </div>
    </section>
  );
}

/** On a place's page: the areas it lies in, the places in it, and who held it over time. */
export function RegionRulers({ rule, name }: { rule: RegionRule; name: string }) {
  return (
    <>
      {rule.within.length > 0 && (
        <div>
          <span className={label}>Lies in:</span>
          <span className="ml-2 text-gray-800 dark:text-gray-200">{places(rule.within, ', in ')}</span>
        </div>
      )}
      {rule.contains.length > 0 && (
        <div>
          <span className={label}>Places in {name}:</span>
          <p className="mt-1 text-gray-800 dark:text-gray-200">{places(rule.contains, ', ')}</p>
        </div>
      )}
      {rule.held.length > 0 && (
        <section aria-labelledby="held-by">
          <h3 id="held-by" className={label}>Who held it:</h3>
          {rule.from && <p className={`mt-1 text-sm ${quiet}`}>As part of {places([rule.from], '')}, where it has no record of its own.</p>}
          <ol className="mt-2 border-l-2 border-gray-300 dark:border-gray-600">
            {rule.held.map(span => (
              <li key={`${span.powerId}${span.from}`} className="relative pb-3 pl-4 text-gray-800 dark:text-gray-200">
                <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-[#123A6D] dark:bg-blue-300" />
                <span className={`mr-2 text-sm tabular-nums ${quiet}`}>{span.years}</span>
                <strong>{span.power}</strong>
                {span.history && <span className={`text-sm ${quiet}`}> (from history)</span>}
                {span.note && <span className={`block text-sm ${quiet}`}>{span.note}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
