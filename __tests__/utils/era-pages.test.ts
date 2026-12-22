import { describe, test, expect } from '@jest/globals';
import { getTimelinePeriods } from '../../app/utils/data-loader';
import { getEra, getStory, mainEra } from '../../app/utils/story/era-data';

const eras = getTimelinePeriods().map(period => getEra(period.slug)!);

describe('era pages', () => {
  test('every event in the story is on exactly one era page, in story order', () => {
    const listed = eras.flatMap(era => era.events.map(event => event.id));
    expect(listed).toEqual(getStory().events.map(event => event.id));
    eras.forEach(era => expect(era.chapters.flatMap(chapter => chapter.events)).toEqual(era.events));
  });

  test('an unknown era has no page', () => {
    expect(getEra('no-such-era')).toBeUndefined();
  });

  test('people and places come from the era’s own events', () => {
    eras.forEach(era => {
      const ids = new Set(era.events.map(event => event.id));
      era.people.forEach(person => {
        expect(person.events.length).toBeGreaterThan(0);
        person.events.forEach(event => expect(ids.has(event.id)).toBe(true));
      });
      expect(era.places.reduce((sum, place) => sum + place.events.length, 0)).toBe(era.events.length);
    });
  });

  test('the New Testament era shows Rome over Jerusalem, and Jesus among its people', () => {
    const era = getEra('new-testament-era')!;
    expect(era.stripLand).toBe('Jerusalem');
    expect(era.strip?.rows[0].lanes[0].map(segment => segment.label)).toEqual(['Rome']);
    expect(era.people.map(person => person.id)).toContain('JESUS');
    const pilate = era.people.find(person => person.id === 'PONTIUS_PILATE');
    expect(pilate?.offices).toEqual(['Governor of Judea, 26–36 AD']);
  });

  test('each era links to its neighbours', () => {
    eras.forEach((era, i) => {
      expect(era.previous?.slug).toBe(eras[i - 1]?.period.slug);
      expect(era.next?.slug).toBe(eras[i + 1]?.period.slug);
    });
  });
});

describe('the era a page links to', () => {
  test('is the one most of the events fall in', () => {
    const atJerusalem = getStory().events.filter(event => event.place === 'JERUSALEM');
    expect(mainEra(atJerusalem)).not.toBe('post-flood-patriarchs');
    expect(mainEra([])).toBeUndefined();
  });
});
