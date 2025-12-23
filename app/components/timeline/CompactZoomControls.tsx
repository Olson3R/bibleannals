'use client';

import { useCallback } from 'react';
import type { UseTimelineZoomReturn } from '../../hooks/useTimelineZoom';

interface CompactZoomControlsProps {
  zoom: UseTimelineZoomReturn;
  className?: string;
}

export function CompactZoomControls({
  zoom,
  className = ''
}: CompactZoomControlsProps) {

  const handleLevelSelect = useCallback((level: number) => {
    zoom.setZoomLevel(level);
  }, [zoom]);

  const levelNames = ['Era', 'Century', 'Decade', 'Year'];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Zoom label - hidden on mobile */}
      <span className="hidden lg:inline text-xs font-medium text-gray-600 dark:text-gray-400">
        Zoom:
      </span>

      {/* Compact zoom controls */}
      <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
        {/* Zoom out button */}
        <button
          onClick={zoom.zoomOut}
          disabled={!zoom.canZoomOut}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Zoom out (less detail)"
          aria-label="Zoom out"
        >
          <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
        </button>

        {/* Level indicators/buttons */}
        <div className="flex items-center mx-1">
          {[1, 2, 3, 4].map((level) => (
            <button
              key={level}
              onClick={() => handleLevelSelect(level)}
              className={`w-6 h-6 text-xs font-medium rounded mx-0.5 transition-all ${
                zoom.currentLevel === level
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400'
              }`}
              title={`${levelNames[level - 1]} View (Level ${level})`}
              aria-label={`Switch to ${levelNames[level - 1]} view`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Zoom in button */}
        <button
          onClick={zoom.zoomIn}
          disabled={!zoom.canZoomIn}
          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Zoom in (more detail)"
          aria-label="Zoom in"
        >
          <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Current level label - shows on hover/focus */}
      <div className="hidden lg:flex items-center">
        <span className="text-xs text-gray-500 dark:text-gray-500">
          {zoom.currentDetailLevel.name}
        </span>
      </div>
    </div>
  );
}

// Minimal mobile version
export function MobileZoomControls({
  zoom,
  className = ''
}: CompactZoomControlsProps) {
  return (
    <div className={`flex items-center ${className}`}>
      <button
        onClick={zoom.zoomOut}
        disabled={!zoom.canZoomOut}
        className="p-1.5 text-gray-600 dark:text-gray-400 disabled:opacity-30"
        aria-label="Zoom out"
      >
        <svg className="w-4 h-4" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
        </svg>
      </button>

      <span className="px-2 text-xs font-medium text-gray-600 dark:text-gray-400">
        L{zoom.currentLevel}
      </span>

      <button
        onClick={zoom.zoomIn}
        disabled={!zoom.canZoomIn}
        className="p-1.5 text-gray-600 dark:text-gray-400 disabled:opacity-30"
        aria-label="Zoom in"
      >
        <svg className="w-4 h-4" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}