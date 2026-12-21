import { getMapLabels, getPins, getScale, labelSize, pinRadius } from '../utils/quiz/map-labels';
import { QUIZ_PLACES } from '../utils/quiz/map-places';
import { MAP_VIEWS, projectPlace } from '../utils/quiz/map-projection';
import shapes from '../utils/quiz/map-shapes.json';
import type { PreparedQuestion } from '../utils/quiz/types';
import { optionLetter } from './styles';

const SCREEN = {
  water: 'fill-sky-100 dark:fill-slate-700',
  land: 'fill-amber-50 stroke-stone-400 dark:fill-stone-600 dark:stroke-stone-400',
  lake: 'fill-sky-100 stroke-stone-400 dark:fill-slate-700 dark:stroke-stone-400',
  river: 'stroke-sky-400 dark:stroke-sky-300',
  waterText: 'fill-sky-800 dark:fill-sky-200',
  text: 'fill-gray-900 dark:fill-gray-100',
  halo: 'stroke-white dark:stroke-gray-900',
  line: 'stroke-gray-900 dark:stroke-gray-100',
};
/** Printed sheets are always light, whatever theme the visitor uses. */
const PAPER = {
  water: 'fill-sky-100',
  land: 'fill-white stroke-stone-500',
  lake: 'fill-sky-100 stroke-stone-500',
  river: 'stroke-sky-500',
  waterText: 'fill-sky-900',
  text: 'fill-gray-900',
  halo: 'stroke-white',
  line: 'stroke-gray-900',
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
  const { label } = MAP_VIEWS[view];
  const colors = paper ? PAPER : SCREEN;
  const radius = pinRadius(view, kind);
  const size = labelSize(view);
  const pins = getPins(question);
  const labels = getMapLabels(question, answered);
  const scale = getScale(view);
  /** Outlines text so it stays readable across coasts and rivers. */
  const halo = { className: `${colors.halo} [paint-order:stroke]`, strokeWidth: size / 6, strokeLinejoin: 'round' as const };

  return (
    <figure className={paper ? 'my-2' : 'mt-4'}>
      <svg
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        role="img"
        aria-label={`Map of ${label} with ${kind === 'find' ? `${pins.length} lettered pins` : 'one place marked'}`}
        className={`block w-full rounded-lg border border-stone-300 ${paper ? '' : 'dark:border-gray-600'} ${
          paper ? (view === 'holy-land' ? 'max-w-[260px]' : 'max-w-[460px]') : view === 'holy-land' ? 'mx-auto max-w-[440px]' : ''}`}
      >
        <rect width={shape.width} height={shape.height} className={colors.water} />
        <path d={shape.land} className={colors.land} strokeWidth={1} />
        <path d={shape.rivers} className={colors.river} fill="none" strokeWidth={2} strokeLinejoin="round" />
        <path d={shape.lakes} className={colors.lake} strokeWidth={1} />

        <g fontSize={size} className={colors.line} strokeWidth={2} fill="none">
          <path d={`M${scale.x} ${scale.bottom - size * 0.35}v${size * 0.35}h${scale.length}v${-size * 0.35}`} />
          <path d={`M${scale.northX} ${scale.bottom}v${-size * 0.9}m${-size * 0.25} ${size * 0.3}l${size * 0.25} ${-size * 0.3}l${size * 0.25} ${size * 0.3}`} />
          <text x={scale.x} y={scale.bottom - size * 0.6} {...halo} className={`${colors.text} ${halo.className}`} fontSize={size * 0.85}>{scale.text}</text>
          <text x={scale.northX} y={scale.bottom - size * 1.1} textAnchor="middle" {...halo} className={`${colors.text} ${halo.className}`} fontSize={size * 0.85} fontWeight="bold">N</text>
        </g>

        {labels.filter(({ kind: labelKind }) => labelKind === 'nearby').map(({ name }) => {
          const { x, y } = projectPlace(view, QUIZ_PLACES.find(place => place.name === name)!);
          return <circle key={name} cx={x} cy={y} r={4} className={colors.text} />;
        })}

        {pins.map(({ name, x, y }, i) => {
          const pickable = onPick && !answered && kind === 'find';
          return (
            // The buttons below the map do the same job for keyboard and screen reader users.
            <g key={name} onClick={pickable ? () => onPick(name) : undefined} className={pickable ? 'cursor-pointer' : undefined}>
              <circle cx={x} cy={y} r={radius} stroke="white" strokeWidth={3}
                className={!answered ? 'fill-red-700' : name === question.answer ? 'fill-green-700' : 'fill-gray-500'} />
              {kind === 'find' && (
                <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={radius * 1.25} fontWeight="bold" fill="white">{optionLetter(i)}</text>
              )}
            </g>
          );
        })}

        {labels.map(({ name, lines, x, y, anchor, kind: labelKind }) => (
          <text key={name} textAnchor={anchor} fontSize={size} {...halo}
            fontStyle={labelKind === 'water' ? 'italic' : undefined}
            fontWeight={labelKind === 'pin' ? 'bold' : undefined}
            className={`${labelKind === 'water' ? colors.waterText : colors.text} ${halo.className}`}>
            {lines.map((line, i) => (
              <tspan key={line} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.15 + size * 0.35}>{line}</tspan>
            ))}
          </text>
        ))}
      </svg>
      <figcaption className={`mt-1 text-xs ${paper ? 'text-gray-600' : 'text-center text-gray-500 dark:text-gray-400'}`}>
        Map data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" className="underline">Natural Earth</a>. Locations are approximate.
        {labels.some(({ kind: labelKind }) => labelKind === 'nearby') && ` Dots show other places known in this era: ${question.map.era}.`}
      </figcaption>
    </figure>
  );
}
