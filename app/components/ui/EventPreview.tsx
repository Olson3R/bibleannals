'use client';

import type { BiblicalEvent, BiblicalPerson } from '../../types/biblical';

interface EventPreviewProps {
  event: BiblicalEvent;
  getPersonById?: (id: string) => BiblicalPerson | undefined;
  getLocationName?: (locationId: string) => string;
}

export function EventPreview({ event, getPersonById, getLocationName }: EventPreviewProps) {
  const truncatedDescription = event.description.length > 150
    ? event.description.substring(0, 150) + '...'
    : event.description;

  const participantNames = event.participants?.slice(0, 3).map(participantId => {
    const person = getPersonById?.(participantId);
    return person?.name || participantId;
  }).filter(Boolean);

  const locationName = getLocationName?.(event.location) || event.location;

  return (
    <div className="p-4 max-w-sm">
      <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-gray-100">
        {event.name}
      </h3>

      <div className="text-sm mb-2">
        <span className="font-semibold text-gray-700 dark:text-gray-300">Date: </span>
        <span className="text-gray-600 dark:text-gray-400">{event.date}</span>
      </div>

      {locationName && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">Location: </span>
          <span className="text-gray-600 dark:text-gray-400">{locationName}</span>
        </div>
      )}

      {participantNames && participantNames.length > 0 && (
        <div className="text-sm mb-2">
          <span className="font-semibold text-gray-700 dark:text-gray-300">Key Participants: </span>
          <span className="text-gray-600 dark:text-gray-400">
            {participantNames.join(', ')}
            {event.participants && event.participants.length > 3 && 
              ` (+${event.participants.length - 3} more)`}
          </span>
        </div>
      )}

      <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
        {truncatedDescription}
      </div>

      {event.references && event.references.length > 0 && (
        <div className="text-xs text-gray-500 dark:text-gray-500 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <span className="font-semibold">Reference: </span>
          {event.references[0]}
          {event.references.length > 1 && ` (+${event.references.length - 1} more)`}
        </div>
      )}

      <div className="text-xs text-blue-600 dark:text-blue-400 mt-2">
        Click for full details →
      </div>
    </div>
  );
}