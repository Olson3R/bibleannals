import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { generateMetaTags } from '../../utils/meta-tags';
import { getTimelinePeriods, getPeriodBySlug, getPeriodEvents, getPeriodPeople, getPeriodRegions } from '../../utils/data-loader';
import { getLocationName } from '../../utils/location-resolver';
import { calculateDateRangeFromPeriods } from '../../utils/date-range';
import { PeriodClient } from './PeriodClient';

interface PeriodPageProps {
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

export function generateMetadata({ params }: PeriodPageProps): Metadata {
  const period = getPeriodBySlug(params.name);

  if (!period) {
    return generateMetaTags({
      title: 'Era Not Found - Bible Annals',
      description: 'The requested era could not be found.',
      url: `/periods/${params.name}/`,
    });
  }

  return generateMetaTags({
    title: `${period.name} (${period.dateRange}) - Bible Annals`,
    description: `${period.description}, ${period.dateRange}. Explore the events, people and places of this era on the Bible Annals timeline.`,
    url: `/periods/${period.slug}/`,
    keywords: ['bible timeline', period.name, 'biblical history'],
  });
}

export default function PeriodPage({ params }: PeriodPageProps) {
  const period = getTimelinePeriods().find(p => p.slug === params.name);
  
  if (!period) {
    notFound();
  }

  const events = getPeriodEvents(period.name);
  const people = getPeriodPeople(period.name);
  const regions = getPeriodRegions(period.name);
  const allPeriods = getTimelinePeriods();
  const { minYear: dataMinYear, maxYear: dataMaxYear } = calculateDateRangeFromPeriods(allPeriods);

  return (
    <PeriodClient 
      period={period}
      events={events}
      people={people}
      regions={regions}
      eventLocationNames={Object.fromEntries(events.map(event => [event.id, getLocationName(event.location)]))}
      dataMinYear={dataMinYear}
      dataMaxYear={dataMaxYear}
    />
  );
}