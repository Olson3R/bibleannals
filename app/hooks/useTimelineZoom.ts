'use client';

import { useState, useCallback, useMemo } from 'react';

export interface DetailLevel {
  zoomLevel: number;
  showEvents: boolean;
  showPeople: boolean;
  showDescriptions: boolean;
  eventDetailLevel: 'dots' | 'cards' | 'full';
  personDetailLevel: 'names' | 'cards' | 'full';
  maxItemsPerSection: number;
  name: string;
  description: string;
}

// Define the 4 zoom levels from the plan
const DETAIL_LEVELS: DetailLevel[] = [
  {
    zoomLevel: 1,
    name: 'Era View',
    description: 'Millennia scale, showing major periods only',
    showEvents: false,
    showPeople: false,
    showDescriptions: false,
    eventDetailLevel: 'dots',
    personDetailLevel: 'names',
    maxItemsPerSection: 0,
  },
  {
    zoomLevel: 2,
    name: 'Century View',
    description: 'Century scale, showing key events',
    showEvents: true,
    showPeople: false,
    showDescriptions: false,
    eventDetailLevel: 'dots',
    personDetailLevel: 'names',
    maxItemsPerSection: 3,
  },
  {
    zoomLevel: 3,
    name: 'Decade View',
    description: 'Decade scale, all events and people visible',
    showEvents: true,
    showPeople: true,
    showDescriptions: false,
    eventDetailLevel: 'cards',
    personDetailLevel: 'cards',
    maxItemsPerSection: 8,
  },
  {
    zoomLevel: 4,
    name: 'Year View',
    description: 'Individual years with full detail',
    showEvents: true,
    showPeople: true,
    showDescriptions: true,
    eventDetailLevel: 'full',
    personDetailLevel: 'full',
    maxItemsPerSection: -1, // No limit
  },
];

export function useTimelineZoom(initialLevel: number = 3) {
  const [currentLevel, setCurrentLevel] = useState<number>(
    Math.max(1, Math.min(4, initialLevel))
  );
  const [scale, setScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const currentDetailLevel = useMemo(() => {
    return DETAIL_LEVELS[currentLevel - 1];
  }, [currentLevel]);

  const zoomIn = useCallback(() => {
    setCurrentLevel(prev => Math.min(4, prev + 1));
    setScale(prev => Math.min(3, prev * 1.2));
  }, []);

  const zoomOut = useCallback(() => {
    setCurrentLevel(prev => Math.max(1, prev - 1));
    setScale(prev => Math.max(0.3, prev / 1.2));
  }, []);

  const setZoomLevel = useCallback((level: number) => {
    const clampedLevel = Math.max(1, Math.min(4, level));
    setCurrentLevel(clampedLevel);
    
    // Adjust scale based on level
    const baseScale = 0.6 + (clampedLevel - 1) * 0.35;
    setScale(baseScale);
  }, []);

  const resetZoom = useCallback(() => {
    setCurrentLevel(3); // Default to Decade View
    setScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  const panBy = useCallback((deltaX: number, deltaY: number) => {
    setPanOffset(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY
    }));
  }, []);

  const setPan = useCallback((x: number, y: number) => {
    setPanOffset({ x, y });
  }, []);

  // Calculate if items should be shown based on current detail level
  const shouldShowEvents = useCallback((itemCount: number) => {
    if (!currentDetailLevel.showEvents) return false;
    if (currentDetailLevel.maxItemsPerSection === -1) return true;
    return itemCount <= currentDetailLevel.maxItemsPerSection;
  }, [currentDetailLevel]);

  const shouldShowPeople = useCallback((itemCount: number) => {
    if (!currentDetailLevel.showPeople) return false;
    if (currentDetailLevel.maxItemsPerSection === -1) return true;
    return itemCount <= currentDetailLevel.maxItemsPerSection;
  }, [currentDetailLevel]);

  const getMaxItems = useCallback(() => {
    if (currentDetailLevel.maxItemsPerSection === -1) return undefined;
    
    return currentDetailLevel.maxItemsPerSection;
  }, [currentDetailLevel]);

  return {
    // Current state
    currentLevel,
    currentDetailLevel,
    scale,
    panOffset,
    
    // Actions
    zoomIn,
    zoomOut,
    setZoomLevel,
    resetZoom,
    panBy,
    setPan,
    
    // Helpers
    shouldShowEvents,
    shouldShowPeople,
    getMaxItems,
    
    // Meta
    availableLevels: DETAIL_LEVELS,
    canZoomIn: currentLevel < 4,
    canZoomOut: currentLevel > 1,
  };
}

export type UseTimelineZoomReturn = ReturnType<typeof useTimelineZoom>;