import { getEvents, getPassages, getPersons, getRegions, getTimelinePeriods } from './utils/data-loader';
import { generateMetaTags } from './utils/meta-tags';
import { buildStory } from './utils/story/story-data';
import { StoryClient } from './story/StoryClient';

export const metadata = generateMetaTags({
  title: 'Bible Annals - The Bible Story in Order, with Maps',
  description: 'Read the events of the Bible in order, from creation to the early church and after, with a map, date and passage for each one.',
  url: '/',
  keywords: ['bible timeline', 'bible story in order', 'bible maps', 'bible events', 'bible chronology'],
});

export default function HomePage() {
  const story = buildStory({ events: getEvents(), persons: getPersons(), regions: getRegions(), passages: getPassages() });
  return <StoryClient data={story} eras={getTimelinePeriods().map(({ slug, name, dateRange }) => ({ slug, name, dateRange }))} />;
}
