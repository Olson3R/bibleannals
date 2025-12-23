'use client';

import React from 'react';
import type { UseTimelineZoomReturn } from '../../hooks/useTimelineZoom';

interface DetailLevelManagerProps {
  zoom: UseTimelineZoomReturn;
  children: React.ReactNode;
  className?: string;
}

interface DetailSectionProps {
  zoom: UseTimelineZoomReturn;
  type: 'events' | 'people' | 'regions';
  items: Array<{ id: string; name: string }>;
  children: React.ReactNode;
  showCount?: boolean;
}

export function DetailLevelManager({ 
  zoom, 
  children, 
  className = '' 
}: DetailLevelManagerProps) {
  return (
    <div 
      className={`transition-all duration-300 ${className}`}
      style={{ 
        transform: `scale(${zoom.scale}) translate(${zoom.panOffset.x}px, ${zoom.panOffset.y}px)`,
        transformOrigin: 'top left'
      }}
    >
      {children}
    </div>
  );
}

export function DetailSection({ 
  zoom, 
  type, 
  items, 
  children, 
  showCount = true 
}: DetailSectionProps) {
  const shouldShow = type === 'events' 
    ? zoom.shouldShowEvents(items.length)
    : type === 'people'
    ? zoom.shouldShowPeople(items.length)
    : true; // Always show regions for now

  const maxItems = zoom.getMaxItems();
  const displayItems = maxItems && maxItems > 0 ? items.slice(0, maxItems) : items;
  const hasMore = maxItems && maxItems > 0 && items.length > maxItems;

  if (!shouldShow) {
    return null;
  }

  // Era View (Level 1) - Show only period headers
  if (zoom.currentLevel === 1) {
    return null; // Periods are handled at the timeline level
  }

  // Century View (Level 2) - Show minimal events as dots
  if (zoom.currentLevel === 2 && type === 'events') {
    return (
      <div className="mb-2">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">
            📅 Events {showCount && `(${items.length})`}
          </h4>
          {hasMore && (
            <span className="text-xs text-gray-500 dark:text-gray-500">
              +{items.length - maxItems!} more
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {displayItems.map((item, index) => (
            <div
              key={item.id || index}
              className="w-2 h-2 bg-blue-500 rounded-full"
              title={item.name}
            ></div>
          ))}
        </div>
      </div>
    );
  }

  // Decade View (Level 3) and Year View (Level 4) - Show full content
  return (
    <div>
      {React.cloneElement(children as React.ReactElement, {
        maxItems: maxItems,
        showDescriptions: zoom.currentDetailLevel.showDescriptions,
        detailLevel: type === 'events' 
          ? zoom.currentDetailLevel.eventDetailLevel 
          : zoom.currentDetailLevel.personDetailLevel
      })}
    </div>
  );
}

interface PeriodVisibilityProps {
  zoom: UseTimelineZoomReturn;
  period: { slug: string; name: string; dateRange: string; description: string };
  children: React.ReactNode;
}

export function PeriodVisibility({ 
  zoom, 
  period, 
  children 
}: PeriodVisibilityProps) {
  // Era View (Level 1) - Only show major periods
  if (zoom.currentLevel === 1) {
    const majorPeriods = [
      'creation', 
      'noah', 
      'abraham', 
      'exodus', 
      'kingdom', 
      'exile', 
      'new-testament'
    ];
    
    if (!majorPeriods.includes(period.slug)) {
      return null;
    }
    
    // Show simplified version for Era View
    return (
      <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200 mb-1">
          {period.name}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {period.dateRange}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
          {period.description.substring(0, 100)}...
        </p>
      </div>
    );
  }

  // All other levels show full content
  return <>{children}</>;
}

interface ZoomLevelIndicatorProps {
  zoom: UseTimelineZoomReturn;
  className?: string;
}

export function ZoomLevelIndicator({ 
  zoom, 
  className = '' 
}: ZoomLevelIndicatorProps) {
  return (
    <div className={`fixed top-4 right-4 bg-black/75 text-white px-3 py-2 rounded text-xs z-50 ${className}`}>
      <div className="font-semibold">
        {zoom.currentDetailLevel.name}
      </div>
      <div className="opacity-75">
        Level {zoom.currentLevel}/4 • {Math.round(zoom.scale * 100)}%
      </div>
    </div>
  );
}