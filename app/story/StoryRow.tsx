import { memo, type MouseEvent, type ReactNode } from 'react';
import { DATE_DEBATES } from '../utils/story/debates';
import type { StoryEvent } from '../utils/story/story-data';
import { focusRing } from './styles';

interface Props {
  event: StoryEvent;
  place: string;
  selected: boolean;
  /** The year is shown once, where it changes. */
  showDate: boolean;
  onPick: (event: StoryEvent) => void;
  /** Phones open the details here, under the event. */
  children?: ReactNode;
}

/** One event in the list. It links to the event's own page, so it also works without scripts. */
export const StoryRow = memo(function StoryRow({ event, place, selected, showDate, onPick, children }: Props) {
  const soft = selected ? 'text-[#D5E2F2]' : 'text-[#45566E] dark:text-gray-400';
  const dot = selected ? `border-white ${event.sure ? 'bg-white' : ''}` : `border-[#A52E1B] dark:border-orange-300 ${event.sure ? 'bg-[#A52E1B] dark:bg-orange-300' : ''}`;
  const pick = (click: MouseEvent) => {
    if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
    click.preventDefault();
    onPick(event);
  };
  return (
    <li>
      <a href={`/events/${event.id}/`} data-event={event.id} onClick={pick} aria-current={selected || undefined}
        className={`block px-4 py-3 md:grid md:min-h-[48px] md:grid-cols-[104px_12px_minmax(0,1fr)] md:items-baseline md:gap-x-2.5 md:px-5 md:py-2 ${focusRing} ${
          selected ? 'bg-[#123A6D] text-white dark:bg-[#1F4E8C]' : 'hover:bg-[#EEF3F9] dark:hover:bg-gray-800'}`}>
        <span className="hidden text-sm tabular-nums md:block">{(showDate || selected) && event.date}</span>
        <span aria-hidden="true" className={`hidden h-3 w-3 rounded-full border-2 md:block ${dot}`} />
        <span className="block">
          <span className="font-bold">{event.name}</span>{' '}
          <span className={`inline-block text-sm ${soft}`}>{event.refs[0]?.label}</span>{' '}
          {DATE_DEBATES[event.id] && <span className="inline-block rounded bg-[#F6D27A] px-2 text-xs font-bold leading-5 text-[#3A2800]">Date debated</span>}
          <span className="block md:hidden">{event.text}</span>
          {!children && <span className={`block text-sm md:hidden ${soft}`}>{event.date}, {place}</span>}
        </span>
      </a>
      {children}
    </li>
  );
});
