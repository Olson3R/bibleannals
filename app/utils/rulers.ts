// Who held a place, and who ruled it, in a given year. Places sit inside larger areas
// (part_of in regions.yaml), and data/rulers.yaml says which power held each area and when.

import type { BiblicalRegion, LandControl, Reign, RulersData } from '../types/biblical';
import { parseDateRange } from './date-parsing';

export interface YearSpan { from: number; to: number }

/**
 * The years a date string covers, as a span that includes `from` and stops before `to`, so a
 * reign ending in 930 BC and the next starting then do not both cover that year. A single year
 * covers just that year. BC years are negative.
 */
export function yearSpan(dates: string): YearSpan | null {
  const { startYear, endYear } = parseDateRange(dates);
  if (startYear === null || endYear === null) return null;
  return { from: startYear, to: endYear > startYear ? endYear : startYear + 1 };
}

const covers = (dates: string, year: number) => {
  const span = yearSpan(dates);
  return span !== null && span.from <= year && year < span.to;
};

/**
 * The place and the areas it lies in, nearest first: Golgotha, Jerusalem, Judah. Another name for
 * a land (same_as) is followed to that land.
 */
export function placeChain(regions: BiblicalRegion[], placeId: string): string[] {
  const byId = new Map(regions.map(region => [region.id, region]));
  const chain: string[] = [];
  let id: string | undefined = placeId;
  while (id && !chain.includes(id)) {
    chain.push(id);
    const region = byId.get(id);
    id = region?.same_as ?? region?.part_of;
  }
  return chain;
}

export interface HeldSpan extends YearSpan { control: LandControl }

/**
 * Who held the place over time, oldest first. A place's own entries come first; the areas it lies
 * in fill the years those leave open, so Jerusalem is a Canaanite city until David even while the
 * land around it is Israel's.
 */
export function controlHistory(data: RulersData, regions: BiblicalRegion[], placeId: string): HeldSpan[] {
  const held: HeldSpan[] = [];
  placeChain(regions, placeId).forEach(id => {
    const taken = [...held];
    data.control.filter(entry => entry.land === id).forEach(control => {
      let pieces = [yearSpan(control.dates)!];
      taken.forEach(({ from, to }) => {
        pieces = pieces.flatMap(piece => [
          { from: piece.from, to: Math.min(piece.to, from) },
          { from: Math.max(piece.from, to), to: piece.to },
        ].filter(part => part.from < part.to));
      });
      pieces.forEach(piece => held.push({ ...piece, control }));
    });
  });
  return held.sort((a, b) => a.from - b.from);
}

export interface RulersAt {
  /** The power that held the place that year. */
  control: LandControl;
  /** Its leader first, then anyone ruling the place under them, then the high priest. */
  reigns: Reign[];
}

/** Who held the place in that year, and who ruled it. Null where the data says nothing. */
export function rulersAt(data: RulersData, regions: BiblicalRegion[], placeId: string, year: number): RulersAt | null {
  const control = controlHistory(data, regions, placeId).find(span => span.from <= year && year < span.to)?.control;
  if (!control) return null;

  const chain = placeChain(regions, placeId);
  const power = control.power;
  const now = data.reigns.filter(reign => covers(reign.dates, year));
  const heads = now.filter(reign => reign.power === power && !reign.over);
  const local = now.filter(reign => reign.over?.some(land => chain.includes(land)));
  const priests = chain.includes('JUDAH') ? now.filter(reign => reign.power === 'HIGH_PRIESTHOOD') : [];
  return { control, reigns: [...heads, ...local.filter(reign => !heads.includes(reign)), ...priests] };
}
