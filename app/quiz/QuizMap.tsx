import { QUIZ_PLACES } from '../utils/quiz/map-places';
import { MAP_VIEWS, MIN_PIN_GAP, projectPlace } from '../utils/quiz/map-projection';
import shapes from '../utils/quiz/map-shapes.json';
import type { PreparedQuestion } from '../utils/quiz/types';
import { optionLetter } from './styles';

const SCREEN = {
  water: 'fill-sky-100 dark:fill-slate-700',
  land: 'fill-amber-50 stroke-stone-400 dark:fill-stone-600 dark:stroke-stone-400',
  lake: 'fill-sky-100 stroke-stone-400 dark:fill-slate-700 dark:stroke-stone-400',
  river: 'stroke-sky-400 dark:stroke-sky-300',
  label: 'fill-sky-800 dark:fill-sky-200',
};
/** Printed sheets are always light, whatever theme the visitor uses. */
const PAPER = {
  water: 'fill-sky-100',
  land: 'fill-white stroke-stone-500',
  lake: 'fill-sky-100 stroke-stone-500',
  river: 'stroke-sky-500',
  label: 'fill-sky-900',
};

export function QuizMap({ question, answered = false, paper = false, onPick }: {
  question: PreparedQuestion;
  answered?: boolean;
  paper?: boolean;
  onPick?: (option: string) => void;
}) {
  if (!question.map) return null;
  const { view, kind } = question.map;
  const shape = shapes[view];
  const { label, sea } = MAP_VIEWS[view];
  const colors = paper ? PAPER : SCREEN;
  const radius = MIN_PIN_GAP[view] / 2 - 2;
  const names = kind === 'find' ? question.options : [question.answer];
  const seaPoint = projectPlace(view, sea);

  return (
    <figure className={paper ? 'my-2' : 'mt-4'}>
      <svg
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        role="img"
        aria-label={`Map of ${label} with ${kind === 'find' ? `${names.length} lettered pins` : 'one place marked'}`}
        className={`block w-full rounded-lg border border-stone-300 ${paper ? '' : 'dark:border-gray-600'} ${
          paper ? (view === 'holy-land' ? 'max-w-[240px]' : 'max-w-[440px]') : view === 'holy-land' ? 'mx-auto max-w-[400px]' : ''}`}
      >
        <rect width={shape.width} height={shape.height} className={colors.water} />
        <path d={shape.land} className={colors.land} strokeWidth={1} />
        <path d={shape.rivers} className={colors.river} fill="none" strokeWidth={2} strokeLinejoin="round" />
        <path d={shape.lakes} className={colors.lake} strokeWidth={1} />
        <text x={seaPoint.x} y={seaPoint.y} textAnchor="middle" fontSize={shape.width / 32} fontStyle="italic" className={colors.label}>
          <tspan x={seaPoint.x}>Mediterranean</tspan>
          <tspan x={seaPoint.x} dy="1.2em">Sea</tspan>
        </text>
        {names.map((name, i) => {
          const place = QUIZ_PLACES.find(candidate => candidate.name === name && candidate.views.includes(view));
          if (!place) return null;
          const { x, y } = projectPlace(view, place);
          const right = answered && kind === 'find' && name === question.answer;
          return (
            // The buttons below the map do the same job for keyboard and screen reader users.
            <g key={name} onClick={onPick && !answered && kind === 'find' ? () => onPick(name) : undefined}
              className={onPick && !answered && kind === 'find' ? 'cursor-pointer' : undefined}>
              <circle cx={x} cy={y} r={kind === 'find' ? radius : radius * 0.65} stroke="white" strokeWidth={3}
                className={right ? 'fill-green-700' : answered && kind === 'find' ? 'fill-gray-500' : 'fill-red-700'} />
              {kind === 'find' && (
                <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={radius * 1.25} fontWeight="bold" fill="white">{optionLetter(i)}</text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className={`mt-1 text-xs ${paper ? 'text-gray-600' : 'text-center text-gray-500 dark:text-gray-400'}`}>
        Map data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" className="underline">Natural Earth</a>. Locations are approximate.
      </figcaption>
    </figure>
  );
}
