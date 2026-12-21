import { getEvents, getPassages, getPersons, getRegions, getTimelinePeriods } from '../utils/data-loader';
import { generateMetaTags } from '../utils/meta-tags';
import { encodePool } from '../utils/quiz/pool-encoding';
import { buildQuestionPool, getKnownNames } from '../utils/quiz/question-pool';
import { QuizClient } from './QuizClient';

export const metadata = generateMetaTags({
  title: 'Bible Quiz - Bible Annals',
  description: 'Test your knowledge of biblical people, places, events and scripture, with map questions. Choose topics, eras and length, play endlessly, or print it.',
  url: '/quiz/',
  keywords: ['bible quiz', 'bible trivia', 'bible map quiz', 'printable bible quiz', 'bible questions'],
});

export default function QuizPage() {
  const data = { events: getEvents(), persons: getPersons(), regions: getRegions(), periods: getTimelinePeriods(), passages: getPassages() };
  return (
    <QuizClient
      encodedPool={encodePool(buildQuestionPool(data))}
      knownNames={getKnownNames(data)}
      eras={data.periods.map(({ slug, name, dateRange }) => ({ slug, name, dateRange }))}
    />
  );
}
