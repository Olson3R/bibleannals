'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PersonPreview } from './PersonPreview';
import { EventPreview } from './EventPreview';
import { calculatePreviewPosition, getViewportDimensions } from '../../utils/preview-position';
import type { BiblicalPerson, BiblicalEvent } from '../../types/biblical';

interface HoverPreviewProps {
  type: 'person' | 'event';
  data: BiblicalPerson | BiblicalEvent;
  triggerRef: React.RefObject<HTMLElement>;
  isVisible: boolean;
  onClose: () => void;
  getPersonById?: (id: string) => BiblicalPerson | undefined;
  getLocationName?: (locationId: string) => string;
}

export function HoverPreview({
  type,
  data,
  triggerRef,
  isVisible,
  onClose,
  getPersonById,
  getLocationName,
}: HoverPreviewProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isVisible && triggerRef.current && previewRef.current) {
      const viewport = getViewportDimensions();
      const previewDimensions = {
        width: 320, // max-w-sm
        height: previewRef.current.offsetHeight || 200,
      };
      
      const newPosition = calculatePreviewPosition(
        triggerRef.current,
        previewDimensions,
        viewport
      );
      
      setPosition(newPosition);
    }
  }, [isVisible, triggerRef]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isVisible) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isVisible, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={previewRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          style={{
            position: 'fixed',
            left: position.x,
            top: position.y,
            zIndex: 9999,
          }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700"
          role="tooltip"
          aria-live="polite"
        >
          {type === 'person' ? (
            <PersonPreview 
              person={data as BiblicalPerson} 
              getPersonById={getPersonById}
            />
          ) : (
            <EventPreview 
              event={data as BiblicalEvent}
              getPersonById={getPersonById}
              getLocationName={getLocationName}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}