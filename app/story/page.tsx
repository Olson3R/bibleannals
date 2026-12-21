import { getEvents, getPassages, getPersons, getRegions, getTimelinePeriods } from '../utils/data-loader';
import { generateMetaTags } from '../utils/meta-tags';
import { buildStory } from '../utils/story/story-data';
import { StoryClient } from './StoryClient';

export const metadata = {
  ...generateMetaTags({
    title: 'The Bible Story in Order, with Maps - Bible Annals',
    description: 'Read the events of the Bible in order, from creation to the early church and after, with a map, date and passage for each one.',
    url: '/story/',
    keywords: ['bible timeline', 'bible story in order', 'bible maps', 'bible events', 'bible chronology'],
  }),
  // On trial: nothing links here yet. Remove this, and add the page to the menu and sitemap, to launch it.
  robots: { index: false, follow: true },
};

export default function StoryPage() {
  const story = buildStory({ events: getEvents(), persons: getPersons(), regions: getRegions(), passages: getPassages() });
  return <StoryClient data={story} eras={getTimelinePeriods().map(({ slug, name, dateRange }) => ({ slug, name, dateRange }))} />;
}
