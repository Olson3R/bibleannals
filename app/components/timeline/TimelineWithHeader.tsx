'use client';

import { CompactZoomControls, MobileZoomControls } from './CompactZoomControls';
import { useZoomContext } from './ZoomableTimeline';
import { ZoomableTimelineContent } from './ZoomableTimelineContent';
import type { ZoomableTimelineContentProps } from './ZoomableTimelineContent';

type TimelineWithHeaderProps = Omit<ZoomableTimelineContentProps, 'viewMode' | 'showEventsToggle' | 'showPeopleToggle' | 'showRegionsToggle' | 'setShowEvents' | 'setShowPeople' | 'setShowRegions'>;

export function TimelineWithHeader(props: TimelineWithHeaderProps) {
  const zoom = useZoomContext();

  return (
    <>
      {/* Zoom Controls Header - only show when timeline is visible */}
      <div className="sticky top-[180px] lg:top-[240px] z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm mb-4">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Timeline View: {zoom.currentDetailLevel.name}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {zoom.currentDetailLevel.description}
              </p>
            </div>

            {/* Desktop zoom controls */}
            <div className="hidden md:block">
              <CompactZoomControls zoom={zoom} />
            </div>

            {/* Mobile zoom controls */}
            <div className="md:hidden">
              <MobileZoomControls zoom={zoom} />
            </div>
          </div>

          {/* Status indicators */}
          <div className="mt-2 flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${
                zoom.currentDetailLevel.showEvents ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}></span>
              <span className={zoom.currentDetailLevel.showEvents ? 'text-green-700 dark:text-green-300' : 'text-gray-500'}>
                Events
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${
                zoom.currentDetailLevel.showPeople ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}></span>
              <span className={zoom.currentDetailLevel.showPeople ? 'text-green-700 dark:text-green-300' : 'text-gray-500'}>
                People
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="text-blue-700 dark:text-blue-300">
                Max {zoom.currentDetailLevel.maxItemsPerSection === -1 ? 'All' : zoom.currentDetailLevel.maxItemsPerSection} items
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <ZoomableTimelineContent {...props} />
    </>
  );
}