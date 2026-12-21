const LOWERCASE_WORDS = new Set(['and', 'of', 'the']);

/** Readable name for a location with no region record: "TYRE_AND_SIDON" to "Tyre and Sidon". */
export function formatLocationId(locationId: string): string {
  return locationId
    .toLowerCase()
    .split('_')
    .map((word, i) => (i > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}
