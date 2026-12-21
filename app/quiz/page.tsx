import { getEvents, getPersons, getRegions, getTimelinePeriods } from '../utils/data-loader';
import { generateMetaTags } from '../utils/meta-tags';
import { encodePool } from '../utils/quiz/pool-encoding';
import { buildQuestionPool, getKnownNames } from '../utils/quiz/question-pool';
import { QuizClient } from './QuizClient';

export const metadata = generateMetaTags({
  title: 'Bible Quiz - Bible Annals',
  description: 'Test your knowledge of biblical people, families, places, events and books. Choose your topics and eras, with multiple choice or typed answers.',
  url: '/quiz/',
  keywords: ['bible quiz', 'bible trivia', 'biblical history', 'bible questions'],
});

export default function QuizPage() {
  const data = { events: getEvents(), persons: getPersons(), regions: getRegions(), periods: getTimelinePeriods() };
  return (
    <QuizClient
      encodedPool={encodePool(buildQuestionPool(data))}
      knownNames={getKnownNames(data)}
      eras={data.periods.map(({ slug, name, dateRange }) => ({ slug, name, dateRange }))}
    />
  );
}
