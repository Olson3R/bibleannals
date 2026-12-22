import Link from 'next/link';
import type { RuleView, RulerStrip } from '../utils/rulers-view';
import { yearsBetween } from '../utils/rulers-view';
import { link, muted } from './styles';

const ROW_TONES = [
  ['bg-[#123A6D] text-white', 'bg-[#2F5A91] text-white'],
  ['bg-[#7A2E1F] text-white', 'bg-[#A5503D] text-white'],
  ['bg-[#C9D5E4] text-[#14243B]', 'bg-[#E6EDF6] text-[#14243B]'],
  ['bg-[#FBE7B5] text-[#3A2800]', 'bg-[#F5D58A] text-[#3A2800]'],
];
const year = (y: number) => (y < 0 ? `${-y} BC` : `${y} AD`);

/** The powers and rulers over the event's place across its era, with a line at the event's year. */
export function RulerStripView({ strip, at, caption = 'Who ruled here in this era' }: { strip: RulerStrip; at?: number; caption?: string }) {
  const span = strip.to - strip.from;
  const left = (y: number) => `${((y - strip.from) / span) * 100}%`;
  const width = (from: number, to: number) => `${((to - from) / span) * 100}%`;
  const marker = at !== undefined && at >= strip.from && at <= strip.to;
  return (
    <figure className="px-4 pb-3 pt-3 md:px-5">
      <figcaption className={`mb-1.5 flex justify-between gap-3 text-sm ${muted}`}>
        <span className="font-semibold">{caption}</span>
        <span>{yearsBetween(strip.from, strip.to)}</span>
      </figcaption>
      <div className="relative">
        {strip.rows.map((row, r) => (
          <div key={row.label} className="flex items-stretch gap-2">
            <span className={`w-24 flex-none truncate py-0.5 text-xs font-semibold leading-5 ${muted}`} title={row.label}>{row.label}</span>
            <div className="relative flex-1">
              {row.lanes.map((lane, l) => (
                <div key={l} className="relative my-px h-5">
                  {lane.map(segment => {
                    const style = { left: left(segment.from), width: width(segment.from, segment.to) };
                    const className = `absolute inset-y-0 overflow-hidden text-ellipsis whitespace-nowrap rounded-sm px-1 text-xs leading-5 ${ROW_TONES[r % 4][segment.tone]}`;
                    return segment.id
                      ? <Link key={`${segment.label}${segment.from}`} href={`/people/${segment.id}/`} prefetch={false} title={segment.title} aria-label={segment.title} style={style} className={`${className} hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500`}>{segment.label}</Link>
                      : <span key={`${segment.label}${segment.from}`} title={segment.title} style={style} className={className}><span className="sr-only">{segment.title}</span><span aria-hidden="true">{segment.label}</span></span>;
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
        {marker && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[6.5rem] right-0">
            <div className="absolute inset-y-[-4px] w-0.5 bg-[#D4A017]" style={{ left: left(at!) }} />
          </div>
        )}
      </div>
      {marker && <p className={`mt-1 text-xs ${muted}`}><span className="mr-1 inline-block h-2.5 w-0.5 bg-[#D4A017] align-middle" />This event, {year(at!)}. Pick a name to open its page.</p>}
    </figure>
  );
}

/** Who held the place in the event's year, its leader, and anyone ruling the place under them. */
export function WhoRuled({ rule }: { rule: RuleView }) {
  return (
    <div>
      <p><strong>{rule.power}</strong></p>
      <ul className="mt-1 space-y-1">
        {rule.reigns.map(reign => (
          <li key={`${reign.name}${reign.title}`}>
            {reign.id ? <Link href={`/people/${reign.id}/`} prefetch={false} className={link}>{reign.name}</Link> : <strong>{reign.name}</strong>}
            <span className={muted}>, {reign.title}, {reign.years}{reign.history && ' (from history)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
