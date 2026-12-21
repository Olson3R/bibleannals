import type { StoryEvent } from './story-data';
import { EXODUS_ROUTE, STORY_PLACES, WATER, placeOnMap, type StoryView } from './places';

export type LabelSide = 'top' | 'bottom' | 'left' | 'right';
export interface MapPin {
  place: string;
  x: number;
  y: number;
  selected: boolean;
  /** Which side the name goes on. Missing where it would run into another one. */
  side?: LabelSide;
  /** Events here, including any at places too close to pin on their own. */
  events: StoryEvent[];
}
interface Box { left: number; right: number; top: number; bottom: number }

const RATIO = 800 / 576;
const PIN_GAP = 16;
const LINE = 20;
const touches = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

function labelBox(x: number, y: number, name: string, side: LabelSide, gap: number): Box {
  const width = name.length * 7.6 + 10;
  if (side === 'left' || side === 'right') {
    const left = side === 'right' ? x + gap : x - gap - width;
    return { left, right: left + width, top: y - LINE / 2, bottom: y + LINE / 2 };
  }
  const top = side === 'bottom' ? y + gap : y - gap - LINE;
  return { left: x - width / 2, right: x + width / 2, top, bottom: top + LINE };
}

/**
 * Pins for the events around the chosen one, laid out for a map `width` pixels wide. Places
 * too close to tell apart share a pin, and names that would overlap are left off.
 */
export function layOutPins(view: StoryView, events: StoryEvent[], names: Record<string, string>, selected: string, width: number): MapPin[] {
  const height = width / RATIO;
  const byPlace = new Map<string, StoryEvent[]>();
  events.forEach(event => byPlace.set(event.place, [...(byPlace.get(event.place) ?? []), event]));

  const pins: MapPin[] = [];
  Array.from(byPlace)
    .sort(([a, here], [b, there]) => Number(b === selected) - Number(a === selected) || there.length - here.length)
    .forEach(([place, here]) => {
      const { lat, lon } = STORY_PLACES[place] ?? {};
      if (lat === undefined || lon === undefined) return;
      const { x, y } = placeOnMap(view, lat, lon);
      if (x < 2 || x > 98 || y < 2 || y > 98) return;
      const near = pins.find(pin => Math.hypot((pin.x - x) * width / 100, (pin.y - y) * height / 100) < PIN_GAP);
      if (near) near.events.push(...here);
      else pins.push({ place, x, y, selected: place === selected, events: [...here] });
    });

  const pixels = (pin: { x: number; y: number }) => ({ x: pin.x * width / 100, y: pin.y * height / 100 });
  const taken: Box[] = WATER[view].map(([name, lat, lon]) => {
    const { x, y } = pixels(placeOnMap(view, lat, lon));
    return labelBox(x, y + LINE / 2, name, 'top', 0);
  });
  const dots = pins.map(pin => ({ pin, ...pixels(pin) }));
  dots.forEach(({ pin, x, y }) => {
    const sides: LabelSide[] = ['right', 'left', 'bottom', 'top'];
    const fits = (side: LabelSide, strict: boolean) => {
      const box = labelBox(x, y, names[pin.place], side, 13);
      if (box.left < 2 || box.right > width - 2 || box.top < 2 || box.bottom > height - 2) return false;
      return !strict || (!taken.some(other => touches(box, other))
        && !dots.some(dot => dot.pin !== pin && touches(box, { left: dot.x - 7, right: dot.x + 7, top: dot.y - 7, bottom: dot.y + 7 })));
    };
    // The chosen place is always named, even if its name has to cover something.
    pin.side = sides.find(side => fits(side, true)) ?? (pin.selected ? sides.find(side => fits(side, false)) ?? 'top' : undefined);
    if (pin.side) taken.push(labelBox(x, y, names[pin.place], pin.side, 13));
  });
  return pins;
}

/** The stops of Israel's journey on one map, split at the furthest one reached so far. */
export function exodusRoute(view: StoryView, soFar: StoryEvent[]): { all: string; travelled: string } {
  const reached = Math.max(-1, ...soFar.map(event => EXODUS_ROUTE.indexOf(event.place)));
  const path = (stops: string[]) => stops.map((id, i) => {
    const { lat, lon } = STORY_PLACES[id];
    const { x, y } = placeOnMap(view, lat!, lon!);
    return `${i ? 'L' : 'M'}${(x * 8).toFixed(1)} ${(y * 5.76).toFixed(1)}`;
  }).join('');
  return { all: path(EXODUS_ROUTE), travelled: path(EXODUS_ROUTE.slice(0, reached + 1)) };
}
