import Link from 'next/link';
import { muted, rule } from '../../story/styles';
import { DATE_DEBATES } from '../../utils/story/debates';
import type { StoryEvent } from '../../utils/story/story-data';

/** Events as rows like the story's list: date, name and passage, then what happened and where. */
export function EventList({ events, places, current }: { events: StoryEvent[]; places: Record<string, string>; current?: string }) {
  return (
    <ol className={`border-t ${rule}`}>
      {events.map((event, i) => {
        const here = event.id === current;
        const dot = here ? 'border-white bg-white' : `border-[#A52E1B] dark:border-orange-300 ${event.sure ? 'bg-[#A52E1B] dark:bg-orange-300' : ''}`;
        return (
          <li key={event.id} className={`border-b ${rule}`}>
            <Link href={`/events/${event.id}/`} prefetch={false} aria-current={here ? 'page' : undefined}
              className={`block px-3 py-2.5 sm:grid sm:grid-cols-[96px_12px_minmax(0,1fr)] sm:items-baseline sm:gap-x-2.5 ${here ? 'bg-[#123A6D] text-white' : 'hover:bg-[#EEF3F9] dark:hover:bg-gray-800'}`}>
              <span className="hidden text-sm tabular-nums sm:block">{event.date !== events[i - 1]?.date && event.date}</span>
              <span aria-hidden="true" className={`hidden h-3 w-3 rounded-full border-2 sm:block ${dot}`} />
              <span className="block">
                <span className="font-bold">{event.name}</span>{' '}
                <span className={`text-sm ${here ? 'text-[#D5E2F2]' : muted}`}>{event.refs[0]?.label}</span>
                {DATE_DEBATES[event.id] && <span className="ml-1 inline-block rounded bg-[#F6D27A] px-2 text-xs font-bold leading-5 text-[#3A2800]">Date debated</span>}
                <span className={`block text-sm ${here ? 'text-[#D5E2F2]' : muted}`}>
                  <span className="sm:hidden">{event.date}, </span>{places[event.place]}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
