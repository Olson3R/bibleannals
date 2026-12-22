import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RulerStripView } from '../../story/StoryRulers';
import { chip, heading, link, muted, rule } from '../../story/styles';
import { getEra } from '../../utils/story/era-data';
import { Empty, EraShell } from '../components/EraShell';
import { eraMetadata, eraParams } from '../components/era-meta';

interface Props { params: { name: string } }

export const generateStaticParams = eraParams;
export const generateMetadata = ({ params }: Props) => eraMetadata(params.name, '');

export default function EraPage({ params }: Props) {
  const era = getEra(params.name);
  if (!era) notFound();
  const { period, chapters, people, places } = era;
  const main = [...people].sort((a, b) => b.events.length - a.events.length).slice(0, 10);
  return (
    <EraShell era={era} tab="">
      {period.primaryBooks.length > 0 && (
        <p className="mb-6"><span className={`font-semibold ${muted}`}>Told in </span>{period.primaryBooks.join(', ')}</p>
      )}
      {chapters.length === 0 ? <Empty era={era} what="events" /> : (
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section aria-labelledby="chapters">
            <h2 id="chapters" className={`${heading} mb-3 text-2xl`}>The story of this era</h2>
            <ol className="space-y-5">
              {chapters.map(chapter => (
                <li key={chapter.title}>
                  <h3 className={`${heading} text-lg text-[#123A6D] dark:text-blue-200`}>{chapter.title}</h3>
                  <ol className={`mt-1 border-l-2 ${rule}`}>
                    {chapter.events.map(event => (
                      <li key={event.id} className="flex gap-3 py-1 pl-3">
                        <span className={`w-20 flex-none text-sm tabular-nums ${muted}`}>{event.date}</span>
                        <Link href={`/#${event.id}`} prefetch={false} className="font-semibold hover:text-[#A52E1B] hover:underline">{event.name}</Link>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ol>
          </section>
          <div className="space-y-8 md:sticky md:top-24 md:self-start">
            {main.length > 0 && (
              <section aria-labelledby="main-people">
                <h2 id="main-people" className={`${heading} mb-3 text-2xl`}>Main people</h2>
                <ul className="flex flex-wrap gap-2">
                  {main.map(person => (
                    <li key={person.id}><Link href={`/people/${person.id}/`} prefetch={false} className={`${chip(false)} inline-flex items-center`}>{person.name}</Link></li>
                  ))}
                </ul>
                <p className="mt-2"><Link href={`/periods/${period.slug}/people/`} prefetch={false} className={link}>All {people.length} people</Link></p>
              </section>
            )}
            {places.length > 0 && (
              <section aria-labelledby="main-places">
                <h2 id="main-places" className={`${heading} mb-3 text-2xl`}>Main places</h2>
                <ul className="space-y-1">
                  {places.slice(0, 6).map(place => (
                    <li key={place.id}>
                      {place.page ? <Link href={`/regions/${place.id}/`} prefetch={false} className={link}>{place.name}</Link> : <strong>{place.name}</strong>}
                      <span className={muted}>, {place.events.length} {place.events.length === 1 ? 'event' : 'events'}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2"><Link href={`/periods/${period.slug}/regions/`} prefetch={false} className={link}>All {places.length} places</Link></p>
              </section>
            )}
          </div>
        </div>
      )}
      {era.strip && (
        <section aria-labelledby="rulers" className="mt-10">
          <h2 id="rulers" className={`${heading} mb-1 text-2xl`}>Who ruled {era.stripLand}</h2>
          <p className={muted}>The land where most of this era’s events happen.</p>
          <div className="-mx-4 mt-3 bg-[#F3F6FA] dark:bg-gray-800 md:mx-0 md:rounded-lg">
            <RulerStripView strip={era.strip} caption={`${era.stripLand}`} />
          </div>
        </section>
      )}
    </EraShell>
  );
}
