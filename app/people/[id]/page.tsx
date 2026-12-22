import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DetailShell, Fact, Facts, Section } from '../../components/detail/DetailShell';
import { DetailMap } from '../../components/detail/DetailMap';
import { EventList } from '../../components/detail/EventList';
import { PersonRulers } from '../../components/PlaceRulers';
import { chip, link, muted } from '../../story/styles';
import type { BiblicalPerson } from '../../types/biblical';
import { formatReference } from '../../utils/bible-links';
import { getBibleUrl } from '../../utils/bible-urls';
import { getEvents, getPersonById, getPersonFamilyGroup, getPersons } from '../../utils/data-loader';
import { generateMetaTags } from '../../utils/meta-tags';
import { getPersonPeriod } from '../../utils/period-detection';
import { getPersonSignificance } from '../../utils/person-summary';
import { personRule } from '../../utils/rulers-server';
import { showYears } from '../../utils/rulers-view';
import { ERA_LABELS } from '../../utils/story/chapters';
import { getStory, mainEra } from '../../utils/story/era-data';

interface PersonPageProps { params: { id: string } }

export function generateStaticParams() {
  return getPersons().map(person => ({ id: person.id }));
}

/** "1010–970 BC", "born 4 BC" or nothing, from what the record gives. */
function lived(person: BiblicalPerson): string {
  if (person.birth_date && person.death_date) return `${showYears(person.birth_date)} – ${showYears(person.death_date)}`;
  if (person.birth_date) return `born ${showYears(person.birth_date)}`;
  if (person.death_date) return `died ${showYears(person.death_date)}`;
  return '';
}

export function generateMetadata({ params }: PersonPageProps): Metadata {
  const person = getPersonById(params.id);
  if (!person) {
    return generateMetaTags({ title: 'Person Not Found - Bible Annals', description: 'The requested biblical person could not be found.', url: `/people/${params.id}/` });
  }
  const events = getStory().events.filter(event => event.who.includes(person.id));
  const when = lived(person);
  const parts = [
    `${person.name}${when ? ` (${when})` : ''}${person.ethnicity ? `, ${person.ethnicity}` : ''}.`,
    getPersonSignificance(person) ?? '',
    events.length ? `In ${events.length === 1 ? 'one event' : `${events.length} events`} of the Bible story, including ${events.slice(0, 3).map(event => event.name).join(', ')}.` : '',
  ];
  return generateMetaTags({
    title: `${person.name} - Bible Annals`,
    description: parts.filter(Boolean).join(' '),
    url: `/people/${person.id}/`,
    type: 'article',
    keywords: ['biblical person', person.name, 'bible', 'biography', person.ethnicity || ''].filter(Boolean),
  });
}

const people = (list: BiblicalPerson[]) => (
  <ul className="flex flex-wrap gap-2">
    {list.map(other => <li key={other.id}><Link href={`/people/${other.id}/`} prefetch={false} className={`${chip(false)} inline-flex items-center`}>{other.name}</Link></li>)}
  </ul>
);

const refLinks = (references: string[]) => references.map((reference, i) => (
  <span key={reference}>{i > 0 && '; '}<a href={getBibleUrl(reference)} target="_blank" rel="noopener noreferrer" className={link}>{formatReference(reference)}</a></span>
));

export default function PersonPage({ params }: PersonPageProps) {
  const person = getPersonById(params.id);
  if (!person) notFound();
  const persons = getPersons();
  const find = (ids?: string[]) => (ids ?? []).map(id => persons.find(other => other.id === id)).filter((other): other is BiblicalPerson => Boolean(other));
  const parents = find(person.parents);
  const spouses = find(person.spouses);
  const children = persons.filter(other => other.parents?.includes(person.id));
  const foster = find(person.foster_father ? [person.foster_father] : []);
  const family = getPersonFamilyGroup(person.id);

  const story = getStory();
  const events = story.events.filter(event => event.who.includes(person.id));
  const rule = personRule(person.id, getEvents().filter(event => event.participants.includes(person.id)));
  const era = mainEra(events) ?? getPersonPeriod(person.id);
  const when = lived(person);
  const significance = getPersonSignificance(person);
  const actions = [
    ...(events[0] ? [{ href: `/#${events[0].id}`, label: 'Follow them in the story' }] : []),
    ...(era ? [{ href: `/periods/${era}/people/`, label: `People in ${ERA_LABELS[era] ?? 'this era'}` }] : []),
  ];

  return (
    <DetailShell
      kind={`Person${when ? ` · ${when}` : ''}`}
      name={person.name}
      lead={significance && <p>{significance}</p>}
      actions={actions}
      facts={
        <div className="space-y-4">
          {events[0] && <DetailMap events={events} places={story.places} selected={events[0]} />}
          <Facts>
            {person.birth_date && <Fact label="Born"><strong>{showYears(person.birth_date)}</strong>{person.birth_date_source && <span className={`block text-sm ${muted}`}>{person.birth_date_source}</span>}</Fact>}
            {person.death_date && <Fact label="Died"><strong>{showYears(person.death_date)}</strong>{person.death_date_source && <span className={`block text-sm ${muted}`}>{person.death_date_source}</span>}</Fact>}
            {person.age && <Fact label="Age">{person.age}</Fact>}
            {person.ethnicity && <Fact label="People">{person.ethnicity}</Fact>}
            {family && (
              <Fact label="Tribe">
                <strong>{family.name}</strong>
                {family.territory && <span className="block">{family.territory}</span>}
                {family.special_role && <span className={`block ${muted}`}>{family.special_role}</span>}
                {family.references.length > 0 && <span className="block text-sm">{refLinks(family.references)}</span>}
              </Fact>
            )}
            {person.created && <Fact label="Note">Created by God</Fact>}
            {person.translated && <Fact label="Note">Taken up to heaven without dying</Fact>}
            {person.names && person.names.length > 0 && (
              <Fact label="Also called">
                {person.names.map((other, i) => (
                  <span key={other.name}>{i > 0 && '; '}{other.name}{other.reference && <> ({refLinks([other.reference])})</>}</span>
                ))}
              </Fact>
            )}
            {person.references && person.references.length > 0 && <Fact label="Read">{refLinks(person.references)}</Fact>}
          </Facts>
        </div>
      }
    >
      {(parents.length > 0 || foster.length > 0 || spouses.length > 0 || children.length > 0) && (
        <Section title="Family" id="family">
          <div className="space-y-3">
            {parents.length > 0 && <div><h3 className="mb-1.5 font-semibold">Parents</h3>{people(parents)}</div>}
            {foster.length > 0 && <div><h3 className="mb-1.5 font-semibold">Foster father</h3>{people(foster)}</div>}
            {spouses.length > 0 && <div><h3 className="mb-1.5 font-semibold">{spouses.length === 1 ? 'Spouse' : 'Spouses'}</h3>{people(spouses)}</div>}
            {children.length > 0 && <div><h3 className="mb-1.5 font-semibold">Children</h3>{people(children)}</div>}
          </div>
        </Section>
      )}
      {events.length > 0 && (
        <Section title={events.length === 1 ? 'Their event' : `Their ${events.length} events`} id="events">
          <EventList events={events} places={story.places} />
        </Section>
      )}
      {(rule.reigned.length > 0 || rule.under.length > 0) && (
        <Section title="Rulers and powers" id="rulers"><PersonRulers rule={rule} /></Section>
      )}
    </DetailShell>
  );
}
