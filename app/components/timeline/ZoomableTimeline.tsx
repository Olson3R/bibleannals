'use client';

import { useCallback, useEffect, useRef, createContext, useContext } from 'react';
import { useTimelineZoom, type UseTimelineZoomReturn } from '../../hooks/useTimelineZoom';
import { DetailLevelManager } from './DetailLevelManager';

// Create context for zoom state
const ZoomContext = createContext<UseTimelineZoomReturn | null>(null);

export const useZoomContext = () => {
  const context = useContext(ZoomContext);
  if (!context) {
    throw new Error('useZoomContext must be used within a ZoomableTimeline');
  }
  return context;
};

interface ZoomableTimelineProps {
  children: React.ReactNode;
  className?: string;
  initialLevel?: number;
}

export function ZoomableTimeline({
  children,
  className = '',
  initialLevel = 3
}: ZoomableTimelineProps) {
  const zoom = useTimelineZoom(initialLevel);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse wheel zoom handler
  const handleWheel = useCallback((e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      
      if (e.deltaY > 0 && zoom.canZoomOut) {
        zoom.zoomOut();
      } else if (e.deltaY < 0 && zoom.canZoomIn) {
        zoom.zoomIn();
      }
    }
  }, [zoom]);

  // Keyboard controls
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target !== document.body) return; // Only handle when not in input/textarea
    
    switch (e.key) {
      case '+':
      case '=':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoom.zoomIn();
        }
        break;
      case '-':
      case '_':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoom.zoomOut();
        }
        break;
      case '0':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoom.resetZoom();
        }
        break;
      case '1':
      case '2':
      case '3':
      case '4':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoom.setZoomLevel(parseInt(e.key));
        }
        break;
      case 'Escape':
        zoom.resetZoom();
        break;
    }
  }, [zoom]);

  // Touch/pinch zoom handling (basic implementation)
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch zoom - could be enhanced with more sophisticated gesture detection
      e.preventDefault();
    }
  }, []);

  // Set up event listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Add wheel listener with passive: false for preventDefault
    container.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('keydown', handleKeyDown);
    container.addEventListener('touchstart', handleTouchStart, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKeyDown);
      container.removeEventListener('touchstart', handleTouchStart);
    };
  }, [handleWheel, handleKeyDown, handleTouchStart]);

  return (
    <ZoomContext.Provider value={zoom}>
      <div
        ref={containerRef}
        className={`relative ${className}`}
        style={{ transformOrigin: 'top left' }}
      >
        <DetailLevelManager zoom={zoom}>
          {children}
        </DetailLevelManager>
      </div>
    </ZoomContext.Provider>
  );
}

// Re-export the hook for use in child components
export { useTimelineZoom } from '../../hooks/useTimelineZoom';