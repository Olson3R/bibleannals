import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { generateMetaTags } from '../../utils/meta-tags';
import { loadTimelineData, getRegionById, getPersonById } from '../../utils/data-loader';
import { getLocationName } from '../../utils/location-resolver';
import { getRegionPeriod } from '../../utils/period-detection';
import { getRegionPeriods } from '../../utils/entity-periods';
import { getRegionCrossReferences } from '../../utils/cross-references';
import { regionRule } from '../../utils/rulers-server';
import { RegionDetailClient } from './RegionDetailClient';
import type { BiblicalPerson } from '../../types/biblical';

interface RegionPageProps {
  params: {
    id: string;
  };
}

// Helper function to create Bible study links for regions
function getRegionStudyUrl(regionName: string): string {
  const searchTerm = encodeURIComponent(regionName);
  return `https://www.bible.com/search/bible?q=${searchTerm}`;
}

export async function generateStaticParams() {
  const data = loadTimelineData();
  return data.regions.map((region) => ({
    id: region.id,
  }));
}

export function generateMetadata({ params }: RegionPageProps): Metadata {
  const region = getRegionById(params.id);

  if (!region) {
    return generateMetaTags({
      title: 'Region Not Found - Bible Annals',
      description: 'The requested biblical region could not be found.',
      url: `/regions/${params.id}/`,
    });
  }

  const people = region.notable_people.map(id => getPersonById(id)?.name).filter(Boolean).slice(0, 5).join(', ');

  return generateMetaTags({
    title: `${region.name} in the Bible - Bible Annals`,
    description: `${region.description}. Location: ${region.location}.${people ? ` Notable people: ${people}.` : ''}`,
    url: `/regions/${region.id}/`,
    type: 'article',
    keywords: ['biblical places', region.name, 'bible', 'geography', region.time_period],
  });
}

export default function RegionPage({ params }: RegionPageProps) {
  const region = getRegionById(params.id);
  
  if (!region) {
    notFound();
  }

  const regionPeriod = getRegionPeriod(params.id);
  const regionPeriods = getRegionPeriods(region.estimated_dates);
  
  // Resolve notable people on server side
  const notablePeople = region.notable_people.map(id => getPersonById(id)).filter((person): person is BiblicalPerson => Boolean(person));
  
  // Resolve region study URL on server side
  const regionStudyUrl = getRegionStudyUrl(region.name);

  // Get comprehensive cross-references
  const data = loadTimelineData();
  const crossRefs = getRegionCrossReferences(region, data.persons, data.events, data.regions);

  // Create location names mapping for events
  const eventLocationNames = Object.fromEntries(
    crossRefs.relatedEvents.map(event => [event.id, getLocationName(event.location)])
  );

  return (
    <RegionDetailClient
      region={region}
      regionPeriod={regionPeriod}
      regionPeriods={regionPeriods}
      notablePeople={notablePeople}
      relatedEvents={crossRefs.relatedEvents}
      relatedRegions={crossRefs.relatedRegions}
      regionStudyUrl={regionStudyUrl}
      eventLocationNames={eventLocationNames}
      rule={regionRule(region.id)}
    />
  );
}