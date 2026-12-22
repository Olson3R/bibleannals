import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { loadTimelineData, getEventById, getPersonById } from '../../utils/data-loader';
import { getEventPeriod } from '../../utils/period-detection';
import { getLocationName } from '../../utils/location-resolver';
import { getBibleUrl } from '../../utils/bible-urls';
import { generateMetaTags } from '../../utils/meta-tags';
import { getEventCrossReferences } from '../../utils/cross-references';
import { MERGED_EVENTS } from '../../data/merged-events';
import { EventDetailClient } from './EventDetailClient';
import { placeRule } from '../../utils/rulers-server';
import type { BiblicalPerson } from '../../types/biblical';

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
  const event = findEvent(params.id);
  
  if (!event) {
    notFound();
  }

  const eventPeriod = getEventPeriod(event.id);
  
  // Resolve participants on server side
  const participants = event.participants.map(id => getPersonById(id)).filter((person): person is BiblicalPerson => Boolean(person));
  
  // Resolve bible references on server side
  const bibleReferences = event.references.map(ref => ({
    reference: ref.replace('.KJV', ''),
    url: getBibleUrl(ref)
  }));

  // Resolve location name on server side
  const locationName = getLocationName(event.location);

  // Get comprehensive cross-references
  const data = loadTimelineData();
  const crossRefs = getEventCrossReferences(event, data.persons, data.events, data.regions);

  // Create location names mapping for related events
  const eventLocationNames = Object.fromEntries(
    crossRefs.relatedEvents.map(e => [e.id, getLocationName(e.location)])
  );

  return (
    <EventDetailClient
      event={event}
      eventPeriod={eventPeriod}
      participants={participants}
      relatedEvents={crossRefs.relatedEvents}
      relatedRegions={crossRefs.relatedRegions}
      bibleReferences={bibleReferences}
      locationName={locationName}
      eventLocationNames={eventLocationNames}
      place={placeRule(event.location, event.date, eventPeriod, event.participants)}
    />
  );
}