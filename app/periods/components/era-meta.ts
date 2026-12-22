import type { Metadata } from 'next';
import { getTimelinePeriods } from '../../utils/data-loader';
import { generateMetaTags } from '../../utils/meta-tags';
import { getEra } from '../../utils/story/era-data';
import type { EraTab } from './EraShell';

export const eraParams = () => getTimelinePeriods().map(period => ({ name: period.slug }));

/** Title and description of an era page, naming a few of what it lists. */
export function eraMetadata(slug: string, tab: EraTab): Metadata {
  const era = getEra(slug);
  const url = `/periods/${slug}/${tab}`;
  if (!era) return generateMetaTags({ title: 'Era Not Found - Bible Annals', description: 'The requested era could not be found.', url });
  const { period } = era;
  const range = period.dateRange;
  const few = (names: string[]) => (names.length ? `, including ${names.slice(0, 4).join(', ')}` : '');
  const pages: Record<EraTab, { title: string; description: string }> = {
    '': {
      title: `${period.name} (${range}) - Bible Annals`,
      description: `${period.description}, ${range}. The events, people, places and rulers of this era, in the order of the Bible story.`,
    },
    'events/': {
      title: `Events in ${period.name} (${range}) - Bible Annals`,
      description: `${era.events.length} events from this era (${range}) in story order${few(era.events.map(event => event.name))}.`,
    },
    'people/': {
      title: `People in ${period.name} (${range}) - Bible Annals`,
      description: `${era.people.length} people from this era (${range})${few(era.people.map(person => person.name))}.`,
    },
    'regions/': {
      title: `Places in ${period.name} (${range}) - Bible Annals`,
      description: `${era.places.length} places from this era (${range})${few(era.places.map(place => place.name))}.`,
    },
  };
  return generateMetaTags({ ...pages[tab], url, keywords: ['bible eras', period.name, 'biblical history'] });
}
