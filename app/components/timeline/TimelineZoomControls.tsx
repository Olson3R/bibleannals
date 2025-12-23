'use client';

import { useCallback } from 'react';
import type { UseTimelineZoomReturn } from '../../hooks/useTimelineZoom';

interface TimelineZoomControlsProps {
  zoom: UseTimelineZoomReturn;
  className?: string;
}

export function TimelineZoomControls({ 
  zoom, 
  className = '' 
}: TimelineZoomControlsProps) {
  
  const handleLevelSelect = useCallback((level: number) => {
    zoom.setZoomLevel(level);
  }, [zoom]);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Timeline Detail Level
        </h3>
        <button
          onClick={zoom.resetZoom}
          className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline"
          title="Reset to default view"
        >
          Reset
        </button>
      </div>

      {/* Current Level Info */}
      <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
        <div className="text-sm font-medium text-blue-800 dark:text-blue-200">
          {zoom.currentDetailLevel.name}
        </div>
        <div className="text-xs text-blue-600 dark:text-blue-300">
          {zoom.currentDetailLevel.description}
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={zoom.zoomOut}
          disabled={!zoom.canZoomOut}
          className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
          title="Zoom out (less detail)"
        >
          −
        </button>
        
        <div className="flex-1 text-center">
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Level {zoom.currentLevel}/4
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            Scale: {Math.round(zoom.scale * 100)}%
          </div>
        </div>
        
        <button
          onClick={zoom.zoomIn}
          disabled={!zoom.canZoomIn}
          className="flex items-center justify-center w-8 h-8 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300"
          title="Zoom in (more detail)"
        >
          +
        </button>
      </div>

      {/* Level Selector */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
          Quick Select:
        </div>
        <div className="grid grid-cols-2 gap-1">
          {zoom.availableLevels.map((level) => (
            <button
              key={level.zoomLevel}
              onClick={() => handleLevelSelect(level.zoomLevel)}
              className={`p-2 text-xs rounded border transition-colors ${
                zoom.currentLevel === level.zoomLevel
                  ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600 text-blue-800 dark:text-blue-200'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
              title={level.description}
            >
              <div className="font-medium">{level.name}</div>
              <div className="text-xs opacity-75">Level {level.zoomLevel}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Level Indicators */}
      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
          Current View Shows:
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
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
            <span className={`w-2 h-2 rounded-full ${
              zoom.currentDetailLevel.showDescriptions ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}></span>
            <span className={zoom.currentDetailLevel.showDescriptions ? 'text-green-700 dark:text-green-300' : 'text-gray-500'}>
              Details
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="text-blue-700 dark:text-blue-300">
              {zoom.currentDetailLevel.maxItemsPerSection === -1 ? 'All' : `Max ${zoom.currentDetailLevel.maxItemsPerSection}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}