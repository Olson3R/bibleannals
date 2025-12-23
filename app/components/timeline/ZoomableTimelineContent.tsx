'use client';

import { NavLink } from '../ui';
import { TimelinePeriodCard } from './TimelinePeriodCard';
import { PeriodVisibility } from './DetailLevelManager';
import { useZoomContext } from './ZoomableTimeline';
import type { BiblicalEvent, BiblicalPerson, BiblicalRegion, TimelinePeriod } from '../../types/biblical';

export interface ZoomableTimelineContentProps {
  timelinePeriods: TimelinePeriod[];
  events: BiblicalEvent[];
  regions: BiblicalRegion[];
  persons: BiblicalPerson[];
  getPersonById: (id: string) => BiblicalPerson | undefined;
  getLocationName?: (locationId: string) => string;
  showEvents: boolean;
  showPeople: boolean;
  showRegions: boolean;
  onEventClick: (event: BiblicalEvent, periodSlug?: string) => void;
  onRegionClick: (region: BiblicalRegion, periodSlug?: string) => void;
  showPeriodEvents: (periodName: string) => void;
  showPeriodPeople: (periodName: string) => void;
  showPeriodRegions: (periodName: string) => void;
  minYear?: number | null;
  maxYear?: number | null;
  matchesPersonTypeFilter?: (person: BiblicalPerson) => boolean;
  matchesEventTypeFilter?: (event: BiblicalEvent) => boolean;
  matchesLocationFilter?: (event: BiblicalEvent) => boolean;
  matchesTagFilter?: (item: BiblicalPerson | BiblicalEvent) => boolean;
  advancedFilters?: {
    personTypes: string[];
    eventTypes: string[];
    locations: string[];
    tags: string[];
  };
  hasDisplayableContent: (
    period: TimelinePeriod,
    events: BiblicalEvent[],
    regions: BiblicalRegion[],
    allPeriods: TimelinePeriod[],
    persons: BiblicalPerson[],
    getPersonById: (id: string) => BiblicalPerson | undefined,
    showEvents: boolean,
    showPeople: boolean,
    showRegions: boolean,
    minYear?: number | null,
    maxYear?: number | null,
    matchesPersonTypeFilter?: (person: BiblicalPerson) => boolean,
    matchesEventTypeFilter?: (event: BiblicalEvent) => boolean,
    matchesLocationFilter?: (event: BiblicalEvent) => boolean,
    matchesTagFilter?: (item: BiblicalPerson | BiblicalEvent) => boolean
  ) => boolean;
  isWithinDateRange: (dateString: string, minYear: number | null, maxYear: number | null) => boolean;
  getPeriodColors: (colorIndex: number) => string;
  viewMode?: string;
  showEventsToggle?: boolean;
  showPeopleToggle?: boolean;
  showRegionsToggle?: boolean;
  setShowEvents?: (value: boolean) => void;
  setShowPeople?: (value: boolean) => void;
  setShowRegions?: (value: boolean) => void;
}

export function ZoomableTimelineContent({
  timelinePeriods,
  events,
  regions,
  persons,
  getPersonById,
  getLocationName,
  showEvents,
  showPeople,
  showRegions,
  onEventClick,
  onRegionClick,
  showPeriodEvents,
  showPeriodPeople,
  showPeriodRegions,
  minYear,
  maxYear,
  matchesPersonTypeFilter,
  matchesEventTypeFilter,
  matchesLocationFilter,
  matchesTagFilter,
  advancedFilters,
  hasDisplayableContent,
  isWithinDateRange,
  getPeriodColors
}: ZoomableTimelineContentProps) {
  // Get zoom state from context
  const zoom = useZoomContext();
  
  const filteredPeriods = timelinePeriods.filter(period => 
    isWithinDateRange(period.dateRange, minYear ?? null, maxYear ?? null) &&
    hasDisplayableContent(
      period, events, regions, timelinePeriods, persons, getPersonById, 
      zoom.currentDetailLevel.showEvents && showEvents, 
      zoom.currentDetailLevel.showPeople && showPeople, 
      showRegions,
      minYear, maxYear,
      matchesPersonTypeFilter, matchesEventTypeFilter, matchesLocationFilter, matchesTagFilter
    )
  );

  return (
    <>
      {/* Timeline Overview - Only show in higher zoom levels */}
      {zoom.currentLevel >= 2 && (
        <section 
          className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-xl p-8 mb-12 border border-gray-200 dark:border-gray-700"
          aria-labelledby="timeline-overview-heading"
        >
          <h2 id="timeline-overview-heading" className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-gray-200">
            Timeline Overview
          </h2>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {filteredPeriods.map((period, index) => (
              <PeriodVisibility key={index} zoom={zoom} period={period}>
                <div className="relative group">
                  <NavLink
                    href={`/periods/${period.slug}`}
                    className={`block px-3 py-3 sm:px-4 sm:py-2 rounded-full border-2 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer min-h-[44px] flex items-center justify-center ${getPeriodColors(period.colorIndex)}`}
                  >
                    <div className="text-center">
                      <div className="font-semibold text-sm text-gray-800 dark:text-gray-200">{period.name}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">{period.dateRange}</div>
                    </div>
                  </NavLink>
                  
                  {/* Copy Link Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      const periodSlug = period.slug;
                      const url = `${window.location.origin}/#period-${periodSlug}`;
                      navigator.clipboard.writeText(url);
                      
                      // Show temporary feedback
                      const button = e.currentTarget as HTMLButtonElement;
                      const originalText = button.innerHTML;
                      button.innerHTML = '✓';
                      button.classList.add('bg-green-100', 'dark:bg-green-800', 'text-green-600', 'dark:text-green-300');
                      setTimeout(() => {
                        button.innerHTML = originalText;
                        button.classList.remove('bg-green-100', 'dark:bg-green-800', 'text-green-600', 'dark:text-green-300');
                      }, 1000);
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-full shadow-sm hover:shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                    title="Copy link to this period on timeline"
                  >
                    🔗
                  </button>
                </div>
              </PeriodVisibility>
            ))}
          </div>
        </section>
      )}

      {/* Main Timeline Content */}
      <main className="relative" role="main" aria-labelledby="main-timeline-heading">
        <h2 id="main-timeline-heading" className="sr-only">Detailed Biblical Timeline</h2>
        
        {/* Vertical Timeline Line - Only show in detailed views */}
        {zoom.currentLevel >= 2 && (
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-gray-300 dark:bg-gray-600" 
            style={{ left: '35px' }} 
            aria-hidden="true"
          />
        )}
        
        {filteredPeriods.map((period, index) => (
          <PeriodVisibility key={index} zoom={zoom} period={period}>
            <article 
              id={`period-${period.slug}`} 
              className={`relative mb-6 ${zoom.currentLevel >= 2 ? 'ml-20' : ''}`} 
              aria-labelledby={`period-${period.slug}-heading`}
            >
              {/* Timeline dot - Only show in detailed views */}
              {zoom.currentLevel >= 2 && (
                <div 
                  className="absolute w-5 h-5 bg-white dark:bg-gray-800 border-4 border-gray-600 dark:border-gray-400 rounded-full z-10 shadow-lg" 
                  style={{ left: zoom.currentLevel >= 2 ? '-55px' : '25px' }} 
                  aria-hidden="true"
                />
              )}
              
              {/* Content */}
              <TimelinePeriodCard
                period={period}
                events={events}
                regions={regions}
                allPeriods={timelinePeriods}
                persons={persons}
                getPersonById={getPersonById}
                getLocationName={getLocationName}
                showEvents={zoom.currentDetailLevel.showEvents && showEvents}
                showPeople={zoom.currentDetailLevel.showPeople && showPeople}
                showRegions={showRegions}
                onEventClick={onEventClick}
                onRegionClick={onRegionClick}
                showPeriodEvents={showPeriodEvents}
                showPeriodPeople={showPeriodPeople}
                showPeriodRegions={showPeriodRegions}
                minYear={minYear}
                maxYear={maxYear}
                matchesPersonTypeFilter={matchesPersonTypeFilter}
                matchesEventTypeFilter={matchesEventTypeFilter}
                matchesLocationFilter={matchesLocationFilter}
                matchesTagFilter={matchesTagFilter}
                advancedFilters={advancedFilters}
                // Zoom-specific props
                zoomLevel={zoom.currentLevel}
                maxEventsOverride={zoom.getMaxItems()}
                maxPeopleOverride={zoom.getMaxItems()}
                showDescriptions={zoom.currentDetailLevel.showDescriptions}
                eventDetailLevel={zoom.currentDetailLevel.eventDetailLevel}
                personDetailLevel={zoom.currentDetailLevel.personDetailLevel}
              />
            </article>
          </PeriodVisibility>
        ))}
      </main>

      {/* Color Legend - Only show in detailed views */}
      {zoom.currentLevel >= 3 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-12 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-xl font-bold text-center mb-4 text-gray-800 dark:text-gray-200">Person Color Guide</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-yellow-200 border border-yellow-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Divine</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-purple-200 border border-purple-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Patriarchs</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-200 border border-red-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Royalty</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-200 border border-green-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Prophets</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-indigo-200 border border-indigo-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Apostles</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-pink-200 border border-pink-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Women</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-200 border border-blue-400 rounded mr-2"></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">Others</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}