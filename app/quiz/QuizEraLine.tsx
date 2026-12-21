import Link from 'next/link';
import type { QuizQuestion } from '../utils/quiz/types';
import type { QuizEra } from './QuizSetup';
import { textLink } from './styles';

/** Whether the era can be offered as a hint: it must be reliable, narrow, and not what is asked. */
export const canHintEra = ({ topic, hideEra, eras }: QuizQuestion) =>
  !hideEra && topic !== 'timeline' && (eras.length === 1 || eras.length === 2);

/** Places the question on the timeline. Eras are stored in order, so the first and last give the span. */
export function QuizEraLine({ question, eras, className = '' }: { question: QuizQuestion; eras: QuizEra[]; className?: string }) {
  const own = eras.filter(era => question.eras.includes(era.slug));
  if (question.hideEra || own.length === 0) return null;
  // A new tab keeps the quiz in progress.
  const link = (era: QuizEra, withDates: boolean) => (
    <Link href={`/periods/${era.slug}/`} target="_blank" className={textLink}>{era.name}{withDates && `, ${era.dateRange}`}</Link>
  );
  return (
    <p className={className}>
      On the timeline:{' '}
      {own.length <= 2
        ? own.map((era, i) => <span key={era.slug}>{i > 0 && ' and '}{link(era, true)}</span>)
        : <>{own.length} eras, from {link(own[0], false)} to {link(own[own.length - 1], false)}</>}
    </p>
  );
}
