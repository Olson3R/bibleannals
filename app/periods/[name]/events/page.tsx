import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { generateMetaTags } from '../../../utils/meta-tags';
import { getTimelinePeriods, getPeriodBySlug, getPeriodEvents, getPersons } from '../../../utils/data-loader';
import { getLocationName } from '../../../utils/location-resolver';
import { calculateDateRangeFromPeriods } from '../../../utils/date-range';
import { PeriodEventsClient } from './PeriodEventsClient';

interface PeriodEventsPageProps {
  params: {
    name: string;
  };
}

export async function generateStaticParams() {
  const periods = getTimelinePeriods();
  return periods.map((period) => ({
    name: period.slug,
  }));
}

export function generateMetadata({ params }: PeriodEventsPageProps): Metadata {
  const period = getPeriodBySlug(params.name);

  if (!period) {
    return generateMetaTags({
      title: 'Era Not Found - Bible Annals',
      description: 'The requested era could not be found.',
      url: `/periods/${params.name}/events/`,
    });
  }

  const events = getPeriodEvents(period.name);
  const examples = events.slice(0, 4).map(item => item.name).join(', ');

  return generateMetaTags({
    title: `Events in ${period.name} (${period.dateRange}) - Bible Annals`,
    description: `${events.length} events from this era (${period.dateRange})${examples ? `, including ${examples}` : ''}.`,
    url: `/periods/${period.slug}/events/`,
    keywords: ['bible timeline', period.name, 'biblical history'],
  });
}

export default function PeriodEventsPage({ params }: PeriodEventsPageProps) {
  const allPeriods = getTimelinePeriods();
  const period = allPeriods.find(p => p.slug === params.name);
  
  if (!period) {
    notFound();
  }

  const allEvents = getPeriodEvents(period.name);
  const allPeople = getPersons();
  const { minYear: dataMinYear, maxYear: dataMaxYear } = calculateDateRangeFromPeriods(allPeriods);

  // Create a map of event IDs to resolved location names
  const eventLocationNames = Object.fromEntries(
    allEvents.map(event => [event.id, getLocationName(event.location)])
  );

  return (
    <PeriodEventsClient 
      period={period}
      allEvents={allEvents}
      allPeople={allPeople}
      timelinePeriods={allPeriods}
      eventLocationNames={eventLocationNames}
      dataMinYear={dataMinYear}
      dataMaxYear={dataMaxYear}
    />
  );
}