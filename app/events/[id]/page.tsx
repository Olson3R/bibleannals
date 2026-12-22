import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { loadTimelineData, getEventById, getRegionById } from '../../utils/data-loader';
import { getLocationName } from '../../utils/location-resolver';
import { generateMetaTags } from '../../utils/meta-tags';
import { MERGED_EVENTS } from '../../data/merged-events';
import Link from 'next/link';
import { DetailShell, Fact, Facts, Section } from '../../components/detail/DetailShell';
import { DetailMap } from '../../components/detail/DetailMap';
import { EventList } from '../../components/detail/EventList';
import { StripBand, placeLinks } from '../../components/PlaceRulers';
import { WhoRuled } from '../../story/StoryRulers';
import { chip, heading, link, muted } from '../../story/styles';
import { DATE_DEBATES } from '../../utils/story/debates';
import { eraOf, getStory } from '../../utils/story/era-data';
import { ERA_LABELS } from '../../utils/story/chapters';
import { STORY_PLACES } from '../../utils/story/places';

interface EventPageProps {
  params: {
    id: string;
  };
}

/** The event at this address. A merged event's old address shows the one it became part of. */
const findEvent = (id: string) => getEventById(MERGED_EVENTS[id] ?? id);

export async function generateStaticParams() {
  const data = loadTimelineData();
  return [...data.events.map(({ id }) => id), ...Object.keys(MERGED_EVENTS)].map(id => ({ id }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const event = findEvent(params.id);
  
  if (!event) {
    return generateMetaTags({
      title: 'Event Not Found - Bible Annals',
      description: 'The requested biblical event could not be found.',
      url: `/events/${params.id}/`,
    });
  }

  const locationName = getLocationName(event.location);
  
  return generateMetaTags({
    title: `${event.name} - Bible Annals`,
    description: `${event.description}. Dated ${event.date}. Location: ${locationName}.`,
    url: `/events/${event.id}/`,
    type: 'article',
    keywords: ['biblical event', event.name, 'bible', 'history', locationName, event.date]
  });
}

export default function EventPage({ params }: EventPageProps) {
  const found = findEvent(params.id);
  if (!found) notFound();
  const story = getStory();
  const index = story.events.findIndex(item => item.id === found.id);
  if (index < 0) notFound();
  const event = story.events[index];
  const { people, places } = story;
  const era = eraOf(event);
  const debate = DATE_DEBATES[event.id];
  const rule = event.rule === undefined ? undefined : story.rules[event.rule];
  const strip = event.strip ? story.strips[event.strip] : undefined;
  const nearby = story.nearby[event.place];
  const placePage = getRegionById(event.place);

  // Nearby in the story, and other events at the same place or with the same main person.
  const around = story.events.slice(Math.max(0, index - 3), index + 4);
  const shown = new Set(around.map(other => other.id));
  // The eight nearest this event in the story, kept in story order.
  const nearest = (keep: (other: typeof event) => boolean) => story.events
    .map((other, at) => ({ other, at }))
    .filter(({ other }) => !shown.has(other.id) && keep(other))
    .sort((a, b) => Math.abs(a.at - index) - Math.abs(b.at - index))
    .slice(0, 8)
    .sort((a, b) => a.at - b.at)
    .map(({ other }) => other);
  const samePlace = nearest(other => other.place === event.place);
  samePlace.forEach(other => shown.add(other.id));
  const main = event.who.find(id => id !== 'GOD_FATHER');
  const withMain = main ? nearest(other => other.who.includes(main)) : [];
  const eraEvents = story.events.filter(other => eraOf(other) === era);

  return (
    <DetailShell
      kind={`Event · ${event.date}`}
      name={event.name}
      lead={<p>{event.text}</p>}
      actions={[
        { href: `/#${event.id}`, label: 'See it in the story' },
        { href: `/periods/${era}/events/`, label: `Events in ${ERA_LABELS[era] ?? 'this era'}` },
      ]}
      facts={
        <div className="space-y-4">
          <DetailMap events={eraEvents} places={places} selected={event} />
          <Facts>
            {event.refs.length > 0 && (
              <Fact label={event.book ? 'Read' : 'Sources'}>
                {event.refs.map(({ label, url }, i) => (
                  <span key={label}>{i > 0 && '; '}{url ? <a href={url} target="_blank" rel="noopener noreferrer" className={link}>{label}</a> : label}</span>
                ))}
              </Fact>
            )}
            <Fact label="Date"><strong>{event.date}</strong> {!event.sure && 'Estimate. '}{event.reason?.replace(/^Estimate: /, '')}</Fact>
            <Fact label="Place">
              {placePage ? <Link href={`/regions/${event.place}/`} prefetch={false} className={link}>{places[event.place]}</Link> : <strong>{places[event.place]}</strong>}
              {' '}{STORY_PLACES[event.place]?.note}
              {event.within && <span className="block">In {placeLinks(event.within, ', in ')}</span>}
              {nearby && <span className={`block ${muted}`}>Nearby: {nearby.map(place => `${place.name} (${place.miles < 1 ? 'under a mile' : `${Math.round(place.miles)} mi`})`).join(', ')}</span>}
            </Fact>
            {rule && <Fact label="Rulers"><WhoRuled rule={rule} /></Fact>}
          </Facts>
        </div>
      }
    >
      {event.quote && (
        <blockquote className="max-w-[52ch] font-serif text-xl italic leading-snug">
          “{event.quote.text}” <cite className="text-base not-italic">{event.quote.ref}, KJV</cite>
        </blockquote>
      )}
      {event.who.length > 0 && (
        <Section title="Who was there" id="who">
          <ul className="flex flex-wrap gap-2">
            {event.who.map(id => (
              <li key={id}><Link href={`/people/${id}/`} prefetch={false} className={`${chip(false)} inline-flex items-center`}>{people[id]}</Link></li>
            ))}
          </ul>
        </Section>
      )}
      {debate && (
        <section aria-labelledby="debate" className="rounded-lg bg-[#FBE7B5] px-4 py-3 text-[#3A2800]">
          <h2 id="debate" className={`${heading} mb-1 text-xl`}>Why the date is debated</h2>
          <ul className="list-disc space-y-1 pl-5">
            {debate.map(({ claim, reason }) => <li key={claim}><strong>{claim}:</strong> {reason}</li>)}
          </ul>
        </section>
      )}
      {strip && <Section title="Who ruled" id="rulers"><StripBand strip={strip} at={event.year} caption="Across this era" /></Section>}
      <Section title="Before and after" id="around"><EventList events={around} places={places} current={event.id} /></Section>
      {samePlace.length > 0 && <Section title={`Also at ${places[event.place]}`} id="same-place"><EventList events={samePlace} places={places} /></Section>}
      {withMain.length > 0 && <Section title={`More with ${people[main!]}`} id="with-main"><EventList events={withMain} places={places} /></Section>}
    </DetailShell>
  );
}
