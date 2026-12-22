'use client';

import { StoryMap } from '../../story/StoryMap';
import { STORY_PLACES } from '../../utils/story/places';
import type { StoryEvent } from '../../utils/story/story-data';

/** The story's map, pinning the events given; a pin opens that event's page. */
export function DetailMap({ events, places, selected }: { events: StoryEvent[]; places: Record<string, string>; selected: StoryEvent }) {
  const view = STORY_PLACES[selected.place]?.view;
  if (!view) return null;
  const shown = events.filter(event => STORY_PLACES[event.place]?.view === view);
  return (
    <div className="overflow-hidden rounded-lg">
      <StoryMap view={view} events={shown} places={places} selected={selected} onPick={event => { window.location.href = `/events/${event.id}/`; }} />
    </div>
  );
}
