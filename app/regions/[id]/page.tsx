import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DetailShell, Fact, Facts, Section } from '../../components/detail/DetailShell';
import { DetailMap } from '../../components/detail/DetailMap';
import { EventList } from '../../components/detail/EventList';
import { HeldBy, placeLinks } from '../../components/PlaceRulers';
import { chip, link, muted } from '../../story/styles';
import type { BiblicalPerson } from '../../types/biblical';
import { getRegionStudyUrl } from '../../utils/bible-urls';
import { getPersonById, getRegionById, getRegions } from '../../utils/data-loader';
import { generateMetaTags } from '../../utils/meta-tags';
import { getRegionPeriod } from '../../utils/period-detection';
import { regionRule } from '../../utils/rulers-server';
import { ERA_LABELS } from '../../utils/story/chapters';
import { getStory, mainEra } from '../../utils/story/era-data';
import { STORY_PLACES } from '../../utils/story/places';

interface RegionPageProps { params: { id: string } }

export function generateStaticParams() {
  return getRegions().map(region => ({ id: region.id }));
}

/** Events at the place, or at places inside it, in story order. */
const eventsAt = (id: string) => getStory().events.filter(event => event.place === id || event.within?.some(area => area.id === id));

export function generateMetadata({ params }: RegionPageProps): Metadata {
  const region = getRegionById(params.id);
  if (!region) {
    return generateMetaTags({ title: 'Region Not Found - Bible Annals', description: 'The requested biblical region could not be found.', url: `/regions/${params.id}/` });
  }
  const people = region.notable_people.map(id => getPersonById(id)?.name).filter(Boolean).slice(0, 5).join(', ');
  return generateMetaTags({
    title: `${region.name} in the Bible - Bible Annals`,
    description: `${region.description}. Location: ${region.location}.${people ? ` Notable people: ${people}.` : ''}`,
    url: `/regions/${region.id}/`,
    type: 'article',
    keywords: ['biblical places', region.name, 'bible', 'geography', region.time_period],
  });
}

export default function RegionPage({ params }: RegionPageProps) {
  const region = getRegionById(params.id);
  if (!region) notFound();
  const story = getStory();
  const events = eventsAt(region.id);
  const own = events.filter(event => event.place === region.id);
  const rule = regionRule(region.id);
  const people = region.notable_people.map(id => getPersonById(id)).filter((person): person is BiblicalPerson => Boolean(person));
  const era = mainEra(events) ?? getRegionPeriod(region.id);
  const pinned = own[0] ?? events[0];
  const note = STORY_PLACES[region.id]?.note;
  const actions = [
    ...(pinned ? [{ href: `/#${pinned.id}`, label: 'See it in the story' }] : []),
    ...(era ? [{ href: `/periods/${era}/regions/`, label: `Places in ${ERA_LABELS[era] ?? 'this era'}` }] : []),
  ];

  return (
    <DetailShell
      kind={`Place · ${region.location}`}
      name={region.name}
      lead={<p>{region.description}.</p>}
      actions={actions}
      facts={
        <div className="space-y-4">
          {pinned && <DetailMap events={events} places={story.places} selected={pinned} />}
          <Facts>
            <Fact label="Where">{region.location}{note && <span className={`block ${muted}`}>{note}</span>}</Fact>
            {rule.within.length > 0 && <Fact label="Lies in">{placeLinks(rule.within, ', in ')}</Fact>}
            {rule.contains.length > 0 && <Fact label="Places in it">{placeLinks(rule.contains, ', ')}</Fact>}
            <Fact label="When">{region.estimated_dates}{region.time_period && <span className={`block ${muted}`}>{region.time_period}</span>}</Fact>
            <Fact label="Study"><a href={getRegionStudyUrl(region.name)} target="_blank" rel="noopener noreferrer" className={link}>Search the Bible for {region.name}</a></Fact>
          </Facts>
        </div>
      }
    >
      {events.length > 0 && (
        <Section title={own.length === events.length ? `Events here (${events.length})` : `Events here and in places inside it (${events.length})`} id="events">
          <EventList events={events} places={story.places} />
        </Section>
      )}
      {people.length > 0 && (
        <Section title="Notable people" id="people">
          <ul className="flex flex-wrap gap-2">
            {people.map(person => <li key={person.id}><Link href={`/people/${person.id}/`} prefetch={false} className={`${chip(false)} inline-flex items-center`}>{person.name}</Link></li>)}
          </ul>
        </Section>
      )}
      {rule.held.length > 0 && <Section title="Who held it" id="held"><HeldBy rule={rule} /></Section>}
    </DetailShell>
  );
}
