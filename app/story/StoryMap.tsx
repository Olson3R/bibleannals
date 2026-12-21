import { useEffect, useRef, useState } from 'react';
import { layOutPins, exodusRoute, type LabelSide } from '../utils/story/map-pins';
import { STORY_PLACES, VIEW_LABELS, WATER, placeOnMap, type StoryView } from '../utils/story/places';
import type { StoryEvent } from '../utils/story/story-data';
import shapes from '../utils/story/story-maps.json';
import { muted } from './styles';

const SIDE: Record<LabelSide, string> = {
  right: 'left-[calc(50%+12px)] top-1/2 -translate-y-1/2',
  left: 'right-[calc(50%+12px)] top-1/2 -translate-y-1/2',
  top: 'bottom-[calc(50%+12px)] left-1/2 -translate-x-1/2',
  bottom: 'top-[calc(50%+12px)] left-1/2 -translate-x-1/2',
};

interface Props {
  view: StoryView;
  /** Events to pin, normally those of the chosen event's era. */
  events: StoryEvent[];
  places: Record<string, string>;
  selected: StoryEvent;
  /** Israel's journey up to the chosen event, when the story is on that journey. */
  travelled?: StoryEvent[];
  onPick: (event: StoryEvent) => void;
}

export function StoryMap({ view, events, places, selected, travelled, onPick }: Props) {
  // Names are only drawn where they fit, so the layout needs the real width.
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => { if (entry.contentRect.width) setWidth(Math.round(entry.contentRect.width)); });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const shape = shapes[view];
  const route = travelled && exodusRoute(view, travelled);
  const pins = layOutPins(view, events, places, selected.place, width);

  return (
    <figure>
      <div ref={box} className="relative aspect-[800/576] w-full overflow-hidden bg-[#A9CDE0] dark:bg-slate-700">
        <svg viewBox={`0 0 ${shape.width} ${shape.height}`} preserveAspectRatio="none" role="img" aria-label={`Map of ${VIEW_LABELS[view]}`} className="absolute inset-0 h-full w-full">
          <path d={shape.land} className="fill-[#F2DFB4] stroke-[#9C8450] dark:fill-stone-600 dark:stroke-stone-400" strokeWidth={1.4} />
          <path d={shape.rivers} className="stroke-[#4E92B4] dark:stroke-sky-400" fill="none" strokeWidth={2.4} strokeLinejoin="round" />
          <path d={shape.lakes} className="fill-[#A9CDE0] stroke-[#4E92B4] dark:fill-slate-700 dark:stroke-sky-400" strokeWidth={1} />
          {route && (
            <g fill="none" className="stroke-[#A52E1B] dark:stroke-orange-300" strokeLinejoin="round" strokeLinecap="round">
              <path d={route.all} strokeOpacity={0.5} strokeWidth={3} strokeDasharray="7 7" />
              <path d={route.travelled} strokeWidth={5} />
            </g>
          )}
        </svg>

        {WATER[view].map(([name, lat, lon]) => {
          const { x, y } = placeOnMap(view, lat, lon);
          return (
            <span key={name} aria-hidden="true" style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-sm italic text-[#1D4F6E] dark:text-sky-200">{name}</span>
          );
        })}

        {pins.map(pin => {
          // Pressing a pin again moves on to the next event at that place.
          const next = pin.events[(pin.events.findIndex(event => event.id === selected.id) + 1) % pin.events.length];
          return (
            <button key={pin.place} type="button" onClick={() => onPick(next)} aria-pressed={pin.selected}
              aria-label={`${places[pin.place]}, ${pin.events.length} ${pin.events.length === 1 ? 'event' : 'events'}`}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className={`absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${pin.selected ? 'z-[2]' : 'z-[1]'}`}>
              <span className={`rounded-full border-2 border-white shadow-[0_0_0_1px_#14243B] ${pin.selected ? 'h-5 w-5 bg-[#A52E1B]' : 'h-3 w-3 bg-[#123A6D] dark:bg-blue-400'}`} />
              {pin.side && (
                <span className={`absolute whitespace-nowrap rounded px-1 text-sm font-bold leading-tight text-[#14243B] ${pin.selected ? 'bg-white' : 'bg-white/75 dark:bg-gray-200/85'} ${SIDE[pin.side]}`}>
                  {places[pin.place]}
                </span>
              )}
            </button>
          );
        })}

        {!pins.some(pin => pin.selected) && (
          <p className="absolute inset-x-3 top-3 z-[2] rounded-md bg-white/90 px-3 py-2 text-sm text-[#14243B]">
            <strong>{places[selected.place]}</strong> {STORY_PLACES[selected.place]?.note}
          </p>
        )}
      </div>
      <figcaption className={`px-2 py-0.5 text-right text-xs ${muted}`}>
        Map data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">Natural Earth</a>
      </figcaption>
    </figure>
  );
}
