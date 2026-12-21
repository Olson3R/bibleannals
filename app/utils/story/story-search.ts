import type { StoryData, StoryEvent } from './story-data';

export interface StoryFilter { who: string; query: string }

/** Whether a reference such as "Genesis 6:5-8:21" covers the chapter asked for. */
function coversChapter(label: string, book: string, chapter: number): boolean {
  const match = label.toLowerCase().match(/^((?:\d )?[a-z ]+) (\d+):\d+(?:-(\d+):)?/);
  return Boolean(match && match[1].startsWith(book) && Number(match[2]) <= chapter && chapter <= Number(match[3] ?? match[2]));
}

export function filterStory({ events, people, places }: StoryData, { who, query }: StoryFilter): StoryEvent[] {
  const text = query.trim().toLowerCase();
  // "Exodus 14" means that chapter, not any event with a 14 in its date.
  const chapter = text.match(/^((?:\d )?[a-z][a-z ]*) (\d+)$/);
  const words = text.split(/\s+/);
  return events.filter(event => {
    if (who && !event.who.includes(who)) return false;
    if (!text) return true;
    if (chapter && event.refs.some(ref => coversChapter(ref.label, chapter[1], Number(chapter[2])))) return true;
    if (chapter && events.some(other => other.refs.some(ref => ref.label.toLowerCase().startsWith(chapter[1])))) return false;
    const searched = [event.name, event.text, event.date, places[event.place], ...event.refs.map(ref => ref.label), ...event.who.map(id => people[id])]
      .join(' ').toLowerCase();
    return words.every(word => searched.includes(word));
  });
}

export interface StoryGroup { title: string; chapter?: number; events: StoryEvent[] }

const NOT_IN_THE_BIBLE = 'Not told in the Bible';
const LAST = 1e9;

/** The same events in the order of the Bible's books, under each chapter they start in. */
export function groupByBook(events: StoryEvent[]): StoryGroup[] {
  const groups = new Map<string, StoryEvent[]>();
  [...events]
    .sort((a, b) => (a.book?.order ?? LAST) - (b.book?.order ?? LAST))
    .forEach(event => {
      const title = event.book?.name ?? NOT_IN_THE_BIBLE;
      groups.set(title, [...(groups.get(title) ?? []), event]);
    });
  return Array.from(groups, ([title, grouped]) => ({ title, events: grouped }));
}

/** The story's own chapters, without any that a filter has emptied. */
export function groupByChapter(events: StoryEvent[], titles: string[]): StoryGroup[] {
  return titles.map((title, chapter) => ({ title, chapter, events: events.filter(event => event.chapter === chapter) }))
    .filter(group => group.events.length > 0);
}
