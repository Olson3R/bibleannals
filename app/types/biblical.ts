// TypeScript interfaces for Bible Annals application

export interface PeriodRelevance {
  period: string;
  relevance: number; // 0.0 to 1.0
  reason: 'contemporary' | 'temporal-proximity' | 'genealogy' | 'prophecy' | 'reference' | 'symbolism' | 'covenant' | 'fulfillment';
  references?: string[];
  notes?: string;
}

export interface BiblicalPerson {
  id: string;
  name: string;
  names?: { name: string; reference: string }[];
  gender?: string;
  ethnicity?: string;
  age?: string;
  birth_date?: string;
  birth_date_source?: string;
  death_date?: string;
  death_date_source?: string;
  parents?: string[];
  spouses?: string[];
  references?: string[];
  created?: boolean;
  translated?: boolean;
  foster_father?: string;
  tags?: string[];
  calculated_periods?: string[];
  additional_relevance?: PeriodRelevance[];
}

export interface FamilyGroup {
  name: string;
  founder: string;
  territory?: string;
  special_role?: string;
  characteristics: string[];
  references: string[];
}

export interface BiblicalEvent {
  id: string;
  name: string;
  date: string;
  date_source?: string;
  location: string;
  description: string;
  participants: string[];
  references: string[];
  tags?: string[];
  calculated_periods?: string[];
  additional_relevance?: PeriodRelevance[];
}

export interface BiblicalRegion {
  id: string;
  name: string;
  description: string;
  location: string;
  time_period: string;
  estimated_dates: string;
  notable_people: string[];
  key_features?: string[];
  population_estimate?: string;
  government_type?: string;
  calculated_periods?: string[];
  additional_relevance?: PeriodRelevance[];
  references?: string[];
  /** The larger area this place lies in, such as JUDAH for Bethlehem. */
  part_of?: string;
  /** Another name for the same land, such as JUDEA for JUDAH. */
  same_as?: string;
}

/** Bible when Scripture names the ruler or the rule; history when only other records do. */
export type RulerSource = 'bible' | 'history';

/** A kingdom, empire or office, such as Rome or the high priesthood. */
export interface Power {
  id: string;
  name: string;
  kind: 'kingdom' | 'empire' | 'city-states' | 'tribes' | 'office';
  description: string;
  references?: string[];
  source?: RulerSource;
}

/**
 * Someone who led a power, or ruled some of its lands (over). A line of rulers, or one with no
 * page of their own, has a name in place of a ruler.
 */
export interface Reign {
  ruler?: string;
  name?: string;
  power: string;
  title: string;
  over?: string[];
  dates: string;
  references?: string[];
  source?: RulerSource;
  note?: string;
}

/** Which power held a land, and when. */
export interface LandControl {
  land: string;
  power: string;
  dates: string;
  references?: string[];
  source?: RulerSource;
  note?: string;
}

export interface RulersData {
  powers: Power[];
  reigns: Reign[];
  control: LandControl[];
}

export interface TimelinePeriod {
  name: string;
  slug: string;
  dateRange: string;
  description: string;
  colorIndex: number;
  primaryBooks: string[];
}

export interface SearchResults {
  persons: BiblicalPerson[];
  events: BiblicalEvent[];
  regions: BiblicalRegion[];
  periods: TimelinePeriod[];
}

export interface DateRange {
  startYear: number | null;
  endYear: number | null;
}

export type ViewType = 'overview' | 'period-events' | 'period-people' | 'period-regions' | 'event-detail' | 'person-detail' | 'region-detail';

export type Era = 'BC' | 'AD';