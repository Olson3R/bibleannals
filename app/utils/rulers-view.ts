// Ready-to-show answers about rulers, built at build time so pages carry only what they display.

import type { BiblicalPerson, BiblicalRegion, Reign, RulersData } from '../types/biblical';
import { controlHistory, placeChain, rulersAt, yearSpan } from './rulers';

export interface ReignView {
  /** The ruler's name, or the name of a line of rulers. */
  name: string;
  /** Person id, when the ruler has a page. */
  id?: string;
  title: string;
  years: string;
  /** Known only from records outside the Bible. */
  history: boolean;
}

export interface RuleView {
  power: string;
  reigns: ReignView[];
}

export interface PlaceLink { id: string; name: string }

export interface StripSegment { label: string; title: string; id?: string; from: number; to: number; tone: number }
export interface StripRow { label: string; lanes: StripSegment[][] }
export interface RulerStrip { from: number; to: number; rows: StripRow[] }

/** "~930-913 BC" as "930–913 BC". */
export const showYears = (dates: string) => dates.replace(/~/g, '').replace(/\s*-\s*/, '–');

export class RulersView {
  private names: Map<string, string>;
  private powers: Map<string, string>;
  private regionsById: Map<string, BiblicalRegion>;

  constructor(private data: RulersData, private regions: BiblicalRegion[], persons: BiblicalPerson[]) {
    this.names = new Map(persons.map(person => [person.id, person.name]));
    this.powers = new Map(data.powers.map(power => [power.id, power.name]));
    this.regionsById = new Map(regions.map(region => [region.id, region]));
  }

  reign(reign: Reign): ReignView {
    return {
      name: reign.ruler ? this.names.get(reign.ruler) ?? reign.ruler : reign.name!,
      id: reign.ruler,
      title: reign.title,
      years: showYears(reign.dates),
      history: reign.source === 'history',
    };
  }

  powerName(id: string) {
    return this.powers.get(id) ?? id;
  }

  /**
   * Who held the place that year and who ruled it, or undefined where the data says nothing. An
   * event that names a ruler in the year their reign ended, such as Belshazzar's feast on the night
   * Babylon fell, happened before the change, so it takes the year before.
   */
  ruledAt(placeId: string, year: number, people: string[] = []): RuleView | undefined {
    const endingNow = this.data.reigns.some(reign => reign.ruler && people.includes(reign.ruler) && yearSpan(reign.dates)?.to === year);
    const found = rulersAt(this.data, this.regions, placeId, endingNow ? year - 1 : year);
    return found ? { power: this.powerName(found.control.power), reigns: found.reigns.map(reign => this.reign(reign)) } : undefined;
  }

  /** The areas a place lies in, nearest first, without the place itself. */
  within(placeId: string): PlaceLink[] {
    return placeChain(this.regions, placeId).slice(1).map(id => ({ id, name: this.regionsById.get(id)?.name ?? id }));
  }

  /** The place whose history a place takes: the nearest one in its chain with any entries. */
  historyOf(placeId: string): string | undefined {
    return placeChain(this.regions, placeId).find(id => this.data.control.some(entry => entry.land === id));
  }

  /** Who held a place over time, for its page. */
  heldBy(placeId: string) {
    return controlHistory(this.data, this.regions, placeId).map(({ from, to, control }) => ({
      power: this.powerName(control.power),
      powerId: control.power,
      from, to,
      years: yearsBetween(from, to),
      history: control.source === 'history',
      note: control.note,
      references: control.references ?? [],
    }));
  }

  /** Rulers whose reigns overlap the years given and who ruled the place then. */
  rulersBetween(placeId: string, from: number, to: number): ReignView[] {
    const chain = placeChain(this.regions, placeId);
    const held = controlHistory(this.data, this.regions, placeId);
    const seen = new Set<string>();
    return this.data.reigns.filter(reign => {
      const span = yearSpan(reign.dates)!;
      const start = Math.max(span.from, from);
      const end = Math.min(span.to, to);
      if (start >= end) return false;
      if (reign.over) return reign.over.some(land => chain.includes(land));
      if (reign.power === 'HIGH_PRIESTHOOD') return false;
      return held.some(h => h.control.power === reign.power && h.from < end && start < h.to);
    }).filter(reign => {
      const key = `${reign.ruler ?? reign.name}|${reign.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(reign => this.reign(reign));
  }

  /**
   * Rows for the rulers strip of an era at a place: who held it, who led that power, and who
   * ruled the place under them. Overlapping reigns go on separate lanes of a row.
   */
  strip(placeId: string, from: number, to: number): RulerStrip | undefined {
    const chain = placeChain(this.regions, placeId);
    const clip = (span: { from: number; to: number }) => ({ from: Math.max(span.from, from), to: Math.min(span.to, to) });
    const held = controlHistory(this.data, this.regions, placeId).map(h => ({ ...h, ...clip(h) })).filter(h => h.from < h.to);
    if (!held.length) return undefined;

    const segment = (reign: Reign, tone: number, span = clip(yearSpan(reign.dates)!)): StripSegment => {
      const view = this.reign(reign);
      return { label: view.name, title: `${view.name}, ${view.title}, ${view.years}`, id: reign.ruler, ...span, tone };
    };
    const heads = held.flatMap(h => this.data.reigns
      .filter(reign => reign.power === h.control.power && !reign.over)
      .map(reign => ({ reign, span: yearSpan(reign.dates)! }))
      .map(({ reign, span }) => ({ reign, span: { from: Math.max(span.from, h.from), to: Math.min(span.to, h.to) } }))
      .filter(({ span }) => span.from < span.to)
      .map(({ reign, span }, i) => segment(reign, i % 2, span)));
    const under = this.data.reigns
      .filter(reign => reign.over?.some(land => chain.includes(land)))
      .map(reign => ({ reign, span: clip(yearSpan(reign.dates)!) }))
      .filter(({ span }) => span.from < span.to)
      .map(({ reign, span }, i) => segment(reign, i % 2, span));
    const priests = chain.includes('JUDAH') ? this.data.reigns
      .filter(reign => reign.power === 'HIGH_PRIESTHOOD')
      .map(reign => ({ reign, span: clip(yearSpan(reign.dates)!) }))
      .filter(({ span }) => span.from < span.to)
      .map(({ reign, span }, i) => segment(reign, i % 2, span)) : [];

    const rows: StripRow[] = [
      { label: 'Held by', lanes: lanes(held.map((h, i) => ({ label: this.powerName(h.control.power), title: `${this.powerName(h.control.power)}, ${yearsBetween(h.from, h.to)}`, from: h.from, to: h.to, tone: i % 2 }))) },
      { label: 'Leader', lanes: lanes(heads) },
      { label: 'Under them', lanes: lanes(under) },
      { label: 'High priest', lanes: lanes(priests) },
    ].filter(row => row.lanes.length);
    return { from, to, rows };
  }
}

/** Puts segments on as few lanes as needed so that none on a lane overlap. */
function lanes(segments: StripSegment[]): StripSegment[][] {
  const out: StripSegment[][] = [];
  [...segments].sort((a, b) => a.from - b.from).forEach(segment => {
    const lane = out.find(row => row[row.length - 1].to <= segment.from);
    if (lane) lane.push(segment);
    else out.push([segment]);
  });
  return out;
}

const year = (y: number) => (y < 0 ? `${-y} BC` : `${y} AD`);

/** A span of years as text, such as "930–586 BC" or "63 BC–395 AD". */
export function yearsBetween(from: number, to: number): string {
  if (to - from <= 1) return year(from);
  if (from < 0 && to <= 0) return `${-from}–${-to} BC`;
  if (from > 0) return `${from}–${to} AD`;
  return `${year(from)}–${year(to)}`;
}
