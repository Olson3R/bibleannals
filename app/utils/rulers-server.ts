// The rulers view for pages built on the server, made once per build.

import { getPersons, getRegions, getRulersData, getTimelinePeriods } from './data-loader';
import { parseDateRange } from './date-parsing';
import { yearSpan } from './rulers';
import { RulersView, type PlaceLink, type ReignView, type RuleView, type RulerStrip } from './rulers-view';

let view: RulersView | null = null;
export function getRulersView(): RulersView {
  if (!view) view = new RulersView(getRulersData(), getRegions(), getPersons());
  return view;
}

export interface PlaceRule {
  within: PlaceLink[];
  rule?: RuleView;
  strip?: RulerStrip;
  year?: number;
}

/** Where a place lies, who ruled it in the year a date starts, and the strip for that era. */
export function placeRule(placeId: string, dates: string, periodSlug?: string | null, people: string[] = []): PlaceRule {
  const rulers = getRulersView();
  const year = yearSpan(dates)?.from;
  const out: PlaceRule = { within: rulers.within(placeId), year };
  if (year === undefined) return out;
  out.rule = rulers.ruledAt(placeId, year, people);
  const period = getTimelinePeriods().find(({ slug }) => slug === periodSlug);
  const range = period && parseDateRange(period.dateRange);
  const land = rulers.historyOf(placeId);
  if (land && range?.startYear != null && range.endYear != null) out.strip = rulers.strip(land, range.startYear, range.endYear);
  return out;
}

export interface PersonRule {
  /** Offices the person held. */
  reigned: (ReignView & { power: string })[];
  /** Rulers over the places of the person's events, at the time of each, oldest first. */
  under: (ReignView & { power: string })[];
}

/** What a person ruled, and who ruled over the places of their events. */
export function personRule(personId: string, events: { location: string; date: string; participants: string[] }[]): PersonRule {
  const rulers = getRulersView();
  const data = getRulersData();
  const reigned = data.reigns.filter(reign => reign.ruler === personId)
    .map(reign => ({ ...rulers.reign(reign), power: rulers.powerName(reign.power) }));
  const seen = new Set<string>();
  const under: PersonRule['under'] = [];
  events
    .map(event => ({ event, year: yearSpan(event.date)?.from }))
    .filter((item): item is { event: typeof events[number]; year: number } => item.year !== undefined)
    .sort((a, b) => a.year - b.year)
    .forEach(({ event, year }) => {
      const rule = rulers.ruledAt(event.location, year, event.participants);
      rule?.reigns.forEach(reign => {
        const key = `${reign.id ?? reign.name}|${reign.title}`;
        if (reign.id === personId || seen.has(key)) return;
        seen.add(key);
        under.push({ ...reign, power: rule.power });
      });
    });
  return { reigned, under };
}

export interface RegionRule {
  within: PlaceLink[];
  /** Places that lie in this one. */
  contains: PlaceLink[];
  /** Who held it over time; inherited from the area it lies in when it has no record of its own. */
  held: ReturnType<RulersView['heldBy']>;
  /** The area whose history this is, when it is not the place itself. */
  from?: PlaceLink;
}

export function regionRule(regionId: string): RegionRule {
  const rulers = getRulersView();
  const regions = getRegions();
  const land = rulers.historyOf(regionId);
  return {
    within: rulers.within(regionId),
    contains: regions.filter(region => region.part_of === regionId || region.same_as === regionId)
      .map(region => ({ id: region.id, name: region.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    held: rulers.heldBy(regionId),
    from: land && land !== regionId ? { id: land, name: regions.find(region => region.id === land)?.name ?? land } : undefined,
  };
}
