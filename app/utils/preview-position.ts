export interface Position {
  x: number;
  y: number;
}

export interface PreviewDimensions {
  width: number;
  height: number;
}

export function calculatePreviewPosition(
  triggerElement: HTMLElement,
  previewDimensions: PreviewDimensions,
  viewport: { width: number; height: number },
  offset: number = 8
): Position {
  const rect = triggerElement.getBoundingClientRect();
  
  // Default position: centered above the trigger element
  let x = rect.left + rect.width / 2 - previewDimensions.width / 2;
  let y = rect.top - previewDimensions.height - offset;
  
  // Adjust if preview goes off the left edge
  if (x < offset) {
    x = offset;
  }
  
  // Adjust if preview goes off the right edge
  if (x + previewDimensions.width > viewport.width - offset) {
    x = viewport.width - previewDimensions.width - offset;
  }
  
  // If preview would go above viewport, show below instead
  if (y < offset) {
    y = rect.bottom + offset;
  }
  
  // If preview would go below viewport, show above
  if (y + previewDimensions.height > viewport.height - offset) {
    y = rect.top - previewDimensions.height - offset;
    
    // If still doesn't fit, show at the top of viewport
    if (y < offset) {
      y = offset;
    }
  }
  
  return { x, y };
}

export function getViewportDimensions() {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}