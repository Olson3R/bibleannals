import { promises as fs } from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import { BiblicalTimeline } from '../components/BiblicalTimeline';
import { getTimelinePeriods } from '../utils/data-loader';
import { generateMetaTags } from '../utils/meta-tags';

interface BiblicalPerson {
  id: string;
  name: string;
  names?: { name: string; reference: string }[];
  gender?: string;
  ethnicity?: string;
  age?: string;
  birth_date?: string;
  death_date?: string;
  parents?: string[];
  spouses?: string[];
  references?: string[];
  created?: boolean;
  translated?: boolean;
  foster_father?: string;
}

interface BiblicalEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  description: string;
  participants: string[];
  references: string[];
}

interface BiblicalRegion {
  id: string;
  name: string;
  description: string;
  location: string;
  time_period: string;
  estimated_dates: string;
  notable_people: string[];
}

interface AncestryData {
  biblical_persons: BiblicalPerson[];
}

interface EventsData {
  biblical_events: BiblicalEvent[];
  locations: Record<string, string>;
}

interface RegionsData {
  biblical_regions: BiblicalRegion[];
}

export const metadata = generateMetaTags({
  title: 'Bible Timeline by Era - Bible Annals',
  description: 'Browse the events, people and places of each era of the Bible and church history. Filter by date, type or place, or compare lifespans on a chart.',
  url: '/timeline/',
  keywords: ['bible timeline', 'biblical eras', 'bible people', 'bible places', 'bible chronology'],
});

export default async function TimelinePage() {
  // Read and parse all YAML files
  const ancestryPath = path.join(process.cwd(), 'data', 'people.yaml');
  const regionsPath = path.join(process.cwd(), 'data', 'regions.yaml');
  const eventsPath = path.join(process.cwd(), 'data', 'events.yaml');
  
  const ancestryContents = await fs.readFile(ancestryPath, 'utf8');
  const regionsContents = await fs.readFile(regionsPath, 'utf8');
  const eventsContents = await fs.readFile(eventsPath, 'utf8');
  
  const ancestryData = yaml.load(ancestryContents) as AncestryData;
  const regionsData = yaml.load(regionsContents) as RegionsData;
  const eventsData = yaml.load(eventsContents) as EventsData;
  const timelinePeriods = getTimelinePeriods();

  return (
    <BiblicalTimeline 
      events={eventsData.biblical_events}
      persons={ancestryData.biblical_persons}
      regions={regionsData.biblical_regions}
      timelinePeriods={timelinePeriods}
    />
  );
}