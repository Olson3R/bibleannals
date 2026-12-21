// Decides which names a quiz map shows and where, so that text never covers a pin or
// other text, and never gives the answer away.

import { QUIZ_PLACES } from './map-places';
import { MIN_PIN_GAP, projectPlace, type MapViewId } from './map-projection';
import shapes from './map-shapes.json';
import type { PreparedQuestion } from './types';

type Anchor = 'start' | 'middle' | 'end';
/** Latitude, longitude, and which part of the text sits there. */
type Spot = [lat: number, lon: number, anchor: Anchor];

export interface MapLabel {
  name: string;
  lines: string[];
  x: number;
  /** Vertical centre of the text. */
  y: number;
  anchor: Anchor;
  kind: 'water' | 'pin' | 'nearby';
}

export interface MapPin { name: string; x: number; y: number }

interface Box { left: number; right: number; top: number; bottom: number }

/** Seas, lakes and rivers, with fallback positions for when a pin is in the way. */
const WATER: Record<MapViewId, { name: string; lines?: string[]; spots: Spot[] }[]> = {
  'holy-land': [
    { name: 'Mediterranean Sea', lines: ['Mediterranean', 'Sea'], spots: [[32.7, 34.25, 'middle'], [33.2, 34.35, 'middle']] },
    { name: 'Sea of Galilee', spots: [[32.8, 35.7, 'start'], [32.95, 35.7, 'start'], [32.62, 35.7, 'start']] },
    { name: 'Jordan River', spots: [[32.15, 35.63, 'start'], [32.3, 35.65, 'start'], [32, 35.63, 'start']] },
    { name: 'Dead Sea', spots: [[31.5, 35.63, 'start'], [31.3, 35.6, 'start'], [31.15, 35.6, 'start']] },
  ],
  'aegean': [
    { name: 'Mediterranean Sea', lines: ['Mediterranean', 'Sea'], spots: [[34.4, 29.3, 'middle'], [34.4, 27.5, 'middle']] },
    { name: 'Aegean Sea', lines: ['Aegean', 'Sea'], spots: [[38.9, 25, 'middle'], [36.4, 25.6, 'middle']] },
    { name: 'Black Sea', spots: [[41.6, 30, 'middle']] },
  ],
  'near-east': [
    { name: 'Mediterranean Sea', lines: ['Mediterranean', 'Sea'], spots: [[34, 21.5, 'middle'], [33.6, 27.5, 'middle']] },
    { name: 'Black Sea', spots: [[42.3, 34.5, 'middle']] },
    { name: 'Red Sea', spots: [[27.6, 36.2, 'start']] },
    { name: 'Nile', spots: [[29.3, 30.6, 'end'], [29.3, 31.7, 'start'], [27.7, 30.2, 'end']] },
    { name: 'Euphrates', spots: [[33.4, 41.6, 'end'], [34.2, 40.4, 'end'], [31.6, 43.6, 'end']] },
    { name: 'Tigris', spots: [[35, 44.1, 'start'], [34.2, 44.9, 'start'], [33.4, 45.2, 'start']] },
    { name: 'Persian Gulf', spots: [[28.6, 48.3, 'end']] },
  ],
};

const SCALE_KM: Record<MapViewId, number> = { 'holy-land': 50, 'aegean': 200, 'near-east': 500 };
const KM_PER_DEGREE = 111.2;
const LINE_HEIGHT = 1.15;
const PADDING = 2;

export const labelSize = (view: MapViewId) => Math.round(shapes[view].width / (view === 'holy-land' ? 28 : 33));
export const pinRadius = (view: MapViewId, kind: 'identify' | 'find') => (MIN_PIN_GAP[view] / 2 - 2) * (kind === 'find' ? 1 : 0.65);

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Space a label takes up. Character width is a generous average, as fonts differ. */
export function labelBox({ lines, x, y, anchor }: Pick<MapLabel, 'lines' | 'x' | 'y' | 'anchor'>, size: number): Box {
  const width = Math.max(...lines.map(line => line.length)) * size * 0.56;
  const height = ((lines.length - 1) * LINE_HEIGHT + 1) * size;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
  return { left: left - PADDING, right: left + width + PADDING, top: y - height / 2, bottom: y + height / 2 };
}

/** Bar and north arrow, in a corner with no places: bottom right for the Holy Land, else bottom left. */
export function getScale(view: MapViewId) {
  const { scale, stretch, width, height } = shapes[view];
  const km = SCALE_KM[view];
  const length = (km * scale * stretch) / KM_PER_DEGREE;
  const size = labelSize(view);
  const text = `${km} km / ${Math.round(km * 0.6214)} mi`;
  const blockWidth = Math.max(length, text.length * size * 0.56) + size * 1.8;
  const left = view === 'holy-land' ? width - blockWidth - 12 : 14;
  const bottom = height - 14;
  const box: Box = { left, right: left + blockWidth, top: bottom - size * 2, bottom };
  return { text, length, size, x: left + size * 1.8, northX: left + size * 0.6, bottom, box };
}

export function getPins(question: PreparedQuestion): MapPin[] {
  if (!question.map) return [];
  const { view, kind } = question.map;
  return (kind === 'find' ? question.options : [question.answer]).flatMap(name => {
    const place = QUIZ_PLACES.find(candidate => candidate.name === name && candidate.views.includes(view));
    return place ? [{ name, ...projectPlace(view, place) }] : [];
  });
}

/**
 * Before an answer, only water is named, leaving out anything the question is about.
 * Afterwards every pin is named, then as many other places from the same era as fit.
 */
export function getMapLabels(question: PreparedQuestion, answered: boolean): MapLabel[] {
  if (!question.map) return [];
  const { view, kind, nearby } = question.map;
  const { width, height } = shapes[view];
  const size = labelSize(view);
  const pins = getPins(question);
  const around = (x: number, y: number, radius: number): Box => ({ left: x - radius, right: x + radius, top: y - radius, bottom: y + radius });
  const taken: Box[] = [getScale(view).box, ...pins.map(pin => around(pin.x, pin.y, pinRadius(view, kind) + 1))];
  const labels: MapLabel[] = [];

  const fits = (box: Box) =>
    box.left >= 0 && box.right <= width && box.top >= 0 && box.bottom <= height && !taken.some(other => overlaps(box, other));
  const place = (name: string, labelKind: MapLabel['kind'], lines: string[], spots: { x: number; y: number; anchor: Anchor }[], dot?: Box) => {
    if (dot && !fits(dot)) return;
    for (const spot of spots) {
      const box = labelBox({ lines, ...spot }, size);
      if (!fits(box)) continue;
      taken.push(box, ...(dot ? [dot] : []));
      labels.push({ name, lines, kind: labelKind, ...spot });
      return;
    }
  };
  const beside = (x: number, y: number, gap: number): { x: number; y: number; anchor: Anchor }[] => [
    { x: x + gap, y, anchor: 'start' },
    { x: x - gap, y, anchor: 'end' },
    { x, y: y - gap - size / 2, anchor: 'middle' },
    { x, y: y + gap + size / 2, anchor: 'middle' },
    { x: x + gap * 0.7, y: y - gap * 0.7 - size / 2, anchor: 'start' },
    { x: x + gap * 0.7, y: y + gap * 0.7 + size / 2, anchor: 'start' },
    { x: x - gap * 0.7, y: y - gap * 0.7 - size / 2, anchor: 'end' },
    { x: x - gap * 0.7, y: y + gap * 0.7 + size / 2, anchor: 'end' },
  ];

  /** Above or below the pin but slid sideways, for long names near an edge or another pin. */
  const slid = (name: string, x: number, y: number) => {
    const half = (labelBox({ lines: [name], x: 0, y: 0, anchor: 'start' }, size).right + PADDING) / 2;
    const gap = pinRadius(view, kind) + 4 + size * 0.6;
    return [-0.8, -0.5, 0.5, 0.8].flatMap(shift => [-gap, gap].map(dy => ({
      x: Math.min(Math.max(x + shift * half, half + 1), width - half - 1), y: y + dy, anchor: 'middle' as const,
    })));
  };

  const asked = new Set([question.answer, ...question.options]);
  const pinned = new Set(pins.map(pin => pin.name));
  if (answered) {
    // The right answer first, so it always gets a name even where four pins crowd together.
    const ordered = [...pins].sort((a, b) => Number(b.name === question.answer) - Number(a.name === question.answer));
    const choices = ordered.map(({ name, x, y }) => [...beside(x, y, pinRadius(view, kind) + 6), ...slid(name, x, y)]
      .map(spot => ({ label: { name, lines: [name], kind: 'pin' as const, ...spot }, box: labelBox({ lines: [name], ...spot }, size) }))
      .filter(({ box }) => fits(box)));
    // At most four pins with sixteen positions each, so trying every combination is cheap.
    type Choice = (typeof choices)[number][number];
    const arrange = (index: number, chosen: Choice[]): Choice[] => {
      if (index === choices.length) return chosen;
      let best: Choice[] = [];
      for (const choice of choices[index]) {
        if (chosen.some(({ box }) => overlaps(box, choice.box))) continue;
        const result = arrange(index + 1, [...chosen, choice]);
        if (result.length > best.length) best = result;
        if (best.length === chosen.length + choices.length - index) return best;
      }
      const without = index === 0 && best.length > 0 ? best : arrange(index + 1, chosen);
      return without.length > best.length ? without : best;
    };
    arrange(0, []).forEach(({ label, box }) => {
      labels.push(label);
      taken.push(box);
    });
  }
  WATER[view]
    .filter(({ name }) => (answered ? !pinned.has(name) : !asked.has(name)))
    .forEach(({ name, lines, spots }) =>
      place(name, 'water', lines ?? [name], spots.map(([lat, lon, anchor]) => ({ ...projectPlace(view, { lat, lon }), anchor }))));
  if (answered) {
    const waterNames = new Set(WATER[view].map(({ name }) => name));
    const answer = pins.find(pin => pin.name === question.answer);
    QUIZ_PLACES
      .filter(({ name, views }) => views.includes(view) && nearby.includes(name) && !pinned.has(name) && !waterNames.has(name))
      .map(other => ({ name: other.name, ...projectPlace(view, other) }))
      // Nearest to the answer first: those are the most useful to learn alongside it.
      .sort((a, b) => (answer ? Math.hypot(a.x - answer.x, a.y - answer.y) - Math.hypot(b.x - answer.x, b.y - answer.y) : 0))
      .forEach(({ name, x, y }) => place(name, 'nearby', [name], beside(x, y, 9), around(x, y, 5)));
  }
  return labels;
}
