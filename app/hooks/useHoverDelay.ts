import { useState, useCallback, useRef } from 'react';

interface UseHoverDelayOptions {
  delay?: number;
  onHover?: () => void;
  onLeave?: () => void;
}

export function useHoverDelay(options: UseHoverDelayOptions = {}) {
  const { delay = 300, onHover, onLeave } = options;
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const handleMouseEnter = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      setIsHovered(true);
      onHover?.();
    }, delay);
  }, [delay, onHover]);

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsHovered(false);
    onLeave?.();
  }, [onLeave]);

  const handleFocus = useCallback(() => {
    setIsHovered(true);
    onHover?.();
  }, [onHover]);

  const handleBlur = useCallback(() => {
    setIsHovered(false);
    onLeave?.();
  }, [onLeave]);

  return {
    isHovered,
    handlers: {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
    },
  };
}