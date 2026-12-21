import shapes from './map-shapes.json';

export type MapViewId = keyof typeof shapes;

export const MAP_VIEWS: Record<MapViewId, { label: string; sea: { lat: number; lon: number } }> = {
  'holy-land': { label: 'the Holy Land', sea: { lat: 32.7, lon: 34.2 } },
  'aegean': { label: 'Greece, Asia Minor and Cyprus', sea: { lat: 34.3, lon: 29.3 } },
  'near-east': { label: 'the lands from Rome to Persia', sea: { lat: 34, lon: 21.5 } },
};

/** Pins closer than this, in the map's own units, would touch or be hard to tell apart. */
export const MIN_PIN_GAP: Record<MapViewId, number> = { 'holy-land': 34, 'aegean': 44, 'near-east': 44 };

/** Position in the map's own coordinates, matching scripts/build-quiz-maps.mjs. */
export function projectPlace(view: MapViewId, { lat, lon }: { lat: number; lon: number }): { x: number; y: number } {
  const { west, north, scale, stretch } = shapes[view];
  return { x: (lon - west) * scale, y: (north - lat) * scale * stretch };
}
