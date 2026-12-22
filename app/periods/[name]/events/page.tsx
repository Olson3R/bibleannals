import Link from 'next/link';
import { notFound } from 'next/navigation';
import { heading, link, muted, rule } from '../../../story/styles';
import { DATE_DEBATES } from '../../../utils/story/debates';
import { getEra, getStory } from '../../../utils/story/era-data';
import { Empty, EraShell } from '../../components/EraShell';
import { eraMetadata, eraParams } from '../../components/era-meta';

interface Props { params: { name: string } }

export const generateStaticParams = eraParams;
export const generateMetadata = ({ params }: Props) => eraMetadata(params.name, 'events/');

export default function EraEventsPage({ params }: Props) {
  const era = getEra(params.name);
  if (!era) notFound();
  const { people, places } = getStory();
  return (
    <EraShell era={era} tab="events/">
      {era.chapters.length === 0 ? <Empty era={era} what="events" /> : era.chapters.map(chapter => (
        <section key={chapter.title} aria-label={chapter.title} className="mb-8">
          <h2 className={`${heading} mb-1 text-2xl text-[#123A6D] dark:text-blue-200`}>{chapter.title}</h2>
          <ol>
            {chapter.events.map(event => (
              <li key={event.id} className={`border-b py-3 md:grid md:grid-cols-[104px_minmax(0,1fr)] md:gap-x-3 ${rule}`}>
                <p className="text-sm font-semibold tabular-nums">{event.date}{!event.sure && <span className={`block font-normal ${muted}`}>estimate</span>}</p>
                <div>
                  <h3 className="text-lg font-bold">
                    <Link href={`/events/${event.id}/`} prefetch={false} className="hover:text-[#A52E1B] hover:underline">{event.name}</Link>
                    {DATE_DEBATES[event.id] && <span className="ml-2 inline-block rounded bg-[#F6D27A] px-2 align-middle text-xs font-bold leading-5 text-[#3A2800]">Date debated</span>}
                  </h3>
                  <p>{event.text}</p>
                  <p className={`mt-1 text-sm ${muted}`}>
                    {places[event.place]}
                    {event.refs.length > 0 && <> · {event.refs.map(ref => ref.label).join('; ')}</>}
                    {event.who.length > 0 && <> · {event.who.map(id => people[id]).join(', ')}</>}
                  </p>
                  <p className="mt-1 text-sm"><Link href={`/#${event.id}`} prefetch={false} className={link}>See it in the story, with its map</Link></p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </EraShell>
  );
}
