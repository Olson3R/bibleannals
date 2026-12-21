import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { generateMetaTags } from '../../../utils/meta-tags';
import { getTimelinePeriods, getPeriodBySlug, getPeriodRegions, getEvents, getPersons } from '../../../utils/data-loader';
import { getLocationName } from '../../../utils/location-resolver';
import { calculateDateRangeFromPeriods } from '../../../utils/date-range';
import { PeriodRegionsClient } from './PeriodRegionsClient';

interface PeriodRegionsPageProps {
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

export function generateMetadata({ params }: PeriodRegionsPageProps): Metadata {
  const period = getPeriodBySlug(params.name);

  if (!period) {
    return generateMetaTags({
      title: 'Era Not Found - Bible Annals',
      description: 'The requested era could not be found.',
      url: `/periods/${params.name}/regions/`,
    });
  }

  const regions = getPeriodRegions(period.name);
  const examples = regions.slice(0, 4).map(item => item.name).join(', ');

  return generateMetaTags({
    title: `Places in ${period.name} (${period.dateRange}) - Bible Annals`,
    description: `${regions.length} places from this era (${period.dateRange})${examples ? `, including ${examples}` : ''}.`,
    url: `/periods/${period.slug}/regions/`,
    keywords: ['bible timeline', period.name, 'biblical history'],
  });
}

export default function PeriodRegionsPage({ params }: PeriodRegionsPageProps) {
  const allPeriods = getTimelinePeriods();
  const period = allPeriods.find(p => p.slug === params.name);
  
  if (!period) {
    notFound();
  }

  const allRegions = getPeriodRegions(period.name);
  const allEvents = getEvents();
  const allPeople = getPersons();
  const { minYear: dataMinYear, maxYear: dataMaxYear } = calculateDateRangeFromPeriods(allPeriods);

  // Create a map of event IDs to resolved location names
  const eventLocationNames = Object.fromEntries(
    allEvents.map(event => [event.id, getLocationName(event.location)])
  );

  return (
    <PeriodRegionsClient 
      period={period}
      allRegions={allRegions}
      allEvents={allEvents}
      allPeople={allPeople}
      timelinePeriods={allPeriods}
      eventLocationNames={eventLocationNames}
      dataMinYear={dataMinYear}
      dataMaxYear={dataMaxYear}
    />
  );
}