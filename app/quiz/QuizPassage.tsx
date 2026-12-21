import type { QuizQuestion } from '../utils/quiz/types';

/** The text under a question: a quotation for scripture, a sentence otherwise. */
export function QuizPassage({ question, className = '' }: { question: QuizQuestion; className?: string }) {
  if (!question.context) return null;
  return question.topic === 'scripture'
    ? <blockquote className={`border-l-4 border-gray-300 pl-4 font-serif ${className}`}>“{question.context}”</blockquote>
    : <p className={className}>{question.context}.</p>;
}
