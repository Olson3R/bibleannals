import Link from 'next/link';
import { notFound } from 'next/navigation';
import { link, muted, rule } from '../../../story/styles';
import { STORY_PLACES } from '../../../utils/story/places';
import { getEra } from '../../../utils/story/era-data';
import { Empty, EraShell } from '../../components/EraShell';
import { eraMetadata, eraParams } from '../../components/era-meta';

interface Props { params: { name: string } }

export const generateStaticParams = eraParams;
export const generateMetadata = ({ params }: Props) => eraMetadata(params.name, 'regions/');

export default function EraPlacesPage({ params }: Props) {
  const era = getEra(params.name);
  if (!era) notFound();
  return (
    <EraShell era={era} tab="regions/">
      {era.places.length === 0 ? <Empty era={era} what="places" /> : (
        <>
          <p className={`mb-4 ${muted}`}>Most events first.</p>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {era.places.map(place => (
              <li key={place.id} className={`border-b py-3 ${rule}`}>
                <h2 className="text-lg font-bold">
                  {place.page ? <Link href={`/regions/${place.id}/`} prefetch={false} className="hover:text-[#A52E1B] hover:underline">{place.name}</Link> : place.name}
                  <span className={`ml-2 text-sm font-normal ${muted}`}>{place.events.length} {place.events.length === 1 ? 'event' : 'events'}</span>
                </h2>
                {(place.within.length > 0 || STORY_PLACES[place.id]?.note) && (
                  <p className={`text-sm ${muted}`}>
                    {place.within.length > 0 && `In ${place.within.map(area => area.name).join(', in ')}. `}
                    {STORY_PLACES[place.id]?.note}
                  </p>
                )}
                {place.heldBy.length > 0 && <p className="text-sm">Held by {place.heldBy.join(', then ')}</p>}
                <p className="mt-1 text-sm">
                  {place.events.slice(0, 3).map((event, i) => (
                    <span key={event.id}>{i > 0 && ', '}<Link href={`/#${event.id}`} prefetch={false} className={link}>{event.name}</Link></span>
                  ))}
                  {place.events.length > 3 && <span className={muted}> and {place.events.length - 3} more</span>}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </EraShell>
  );
}
