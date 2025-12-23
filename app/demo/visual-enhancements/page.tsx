import { Suspense } from 'react';
import { promises as fs } from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import { VisualEnhancementsDemo } from './VisualEnhancementsDemo';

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
  children?: string[];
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

export default async function VisualEnhancementsDemoPage() {
  // Read and parse all YAML files
  const ancestryPath = path.join(process.cwd(), 'data', 'people.yaml');
  const regionsPath = path.join(process.cwd(), 'data', 'regions.yaml');
  const eventsPath = path.join(process.cwd(), 'data', 'events.yaml');
  
  const ancestryContents = await fs.readFile(ancestryPath, 'utf8');
  const regionsContents = await fs.readFile(regionsPath, 'utf8');
  const eventsContents = await fs.readFile(eventsPath, 'utf8');
  
  const ancestryData = yaml.load(ancestryContents) as { biblical_persons: BiblicalPerson[] };
  const regionsData = yaml.load(regionsContents) as { biblical_regions: BiblicalRegion[] };
  const eventsData = yaml.load(eventsContents) as { biblical_events: BiblicalEvent[] };

  return (
    <Suspense fallback={<div className="flex justify-center items-center min-h-screen">Loading...</div>}>
      <VisualEnhancementsDemo
        persons={ancestryData.biblical_persons}
        events={eventsData.biblical_events}
        regions={regionsData.biblical_regions}
      />
    </Suspense>
  );
}