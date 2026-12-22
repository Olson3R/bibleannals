import Link from 'next/link';
import { notFound } from 'next/navigation';
import { heading, link, muted, rule } from '../../../story/styles';
import { yearsBetween } from '../../../utils/rulers-view';
import { getEra } from '../../../utils/story/era-data';
import { Empty, EraShell } from '../../components/EraShell';
import { eraMetadata, eraParams } from '../../components/era-meta';

interface Props { params: { name: string } }

export const generateStaticParams = eraParams;
export const generateMetadata = ({ params }: Props) => eraMetadata(params.name, 'people/');

export default function EraPeoplePage({ params }: Props) {
  const era = getEra(params.name);
  if (!era) notFound();
  // Lifespans are drawn for those whose birth and death are both known.
  const lives = era.people.filter(person => person.born !== undefined && person.died !== undefined && person.died > person.born);
  const from = Math.min(era.from, ...lives.map(person => person.born!));
  const to = Math.max(era.to, ...lives.map(person => person.died!));
  const at = (year: number) => `${((year - from) / (to - from)) * 100}%`;
  return (
    <EraShell era={era} tab="people/">
      {era.people.length === 0 ? <Empty era={era} what="people" /> : (
        <>
          <p className={`mb-4 ${muted}`}>In the order they first appear in the story.</p>
          <ol>
            {era.people.map(person => (
              <li key={person.id} className={`border-b py-3 ${rule}`}>
                <h2 className="text-lg font-bold">
                  <Link href={`/people/${person.id}/`} prefetch={false} className="hover:text-[#A52E1B] hover:underline">{person.name}</Link>
                  {person.lived && <span className={`ml-2 text-sm font-normal ${muted}`}>{person.lived}</span>}
                </h2>
                {person.offices.length > 0 && <p>{person.offices.join('; ')}</p>}
                <p className={`text-sm ${muted}`}>
                  {person.events.length === 1 ? 'In ' : `In ${person.events.length} events: `}
                  {person.events.slice(0, 4).map((event, i) => (
                    <span key={event.id}>{i > 0 && ', '}<Link href={`/#${event.id}`} prefetch={false} className={link}>{event.name}</Link></span>
                  ))}
                  {person.events.length > 4 && ` and ${person.events.length - 4} more`}
                </p>
              </li>
            ))}
          </ol>
          {lives.length > 1 && (
            <section aria-labelledby="lifespans" className="mt-10">
              <h2 id="lifespans" className={`${heading} mb-1 text-2xl`}>Lifespans</h2>
              <p className={`mb-3 ${muted}`}>Where both birth and death are dated. The shaded band is this era, {yearsBetween(era.from, era.to)}.</p>
              <div className="relative">
                <div aria-hidden="true" className="absolute inset-y-0 left-[9.5rem] right-0">
                  <div className="absolute inset-y-0 bg-[#E6EDF6] dark:bg-gray-800" style={{ left: at(era.from), width: `calc(${at(era.to)} - ${at(era.from)})` }} />
                </div>
                <ul className="relative">
                  {lives.sort((a, b) => a.born! - b.born!).map(person => (
                    <li key={person.id} className="flex items-center gap-2 py-0.5">
                      <Link href={`/people/${person.id}/`} prefetch={false} className="w-36 flex-none truncate text-sm font-semibold hover:underline">{person.name}</Link>
                      <span className="relative h-4 flex-1">
                        <span className="absolute inset-y-0 rounded-sm bg-[#123A6D] dark:bg-blue-300" style={{ left: at(person.born!), width: `calc(${at(person.died!)} - ${at(person.born!)})` }}
                          title={`${person.name}, ${yearsBetween(person.born!, person.died!)}`} />
                        <span className="sr-only">{yearsBetween(person.born!, person.died!)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className={`mt-1 flex justify-between pl-[9.5rem] text-xs ${muted}`}><span>{yearsBetween(from, from + 1)}</span><span>{yearsBetween(to, to + 1)}</span></p>
            </section>
          )}
        </>
      )}
    </EraShell>
  );
}
