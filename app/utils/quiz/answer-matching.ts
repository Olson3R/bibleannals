// Forgiving comparison for typed quiz answers

const IGNORED_WORDS = new Set(['the', 'a', 'an', 'king', 'queen', 'prophet', 'apostle', 'book', 'land', 'city', 'of', 'in', 'at', 'mount', 'mt', 'saint', 'st']);
const ORDINALS: Record<string, string> = { first: '1', '1st': '1', i: '1', second: '2', '2nd': '2', ii: '2', third: '3', '3rd': '3', iii: '3' };

/** Lowercases, strips accents and punctuation, and drops words that don't identify the answer. */
export function normalizeAnswer(text: string): string {
  const words = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]s?\b/g, '')
    .replace(/-/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (words.length > 1 && ORDINALS[words[0]]) words[0] = ORDINALS[words[0]];
  const kept = words.filter(word => !IGNORED_WORDS.has(word));
  return (kept.length > 0 ? kept : words).join(' ');
}

/** Edit distance counting insertions, deletions, substitutions and adjacent swaps. */
export function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

function allowedTypos(length: number): number {
  if (length >= 8) return 2;
  return length >= 5 ? 1 : 0;
}

/**
 * Checks a typed answer, allowing small typos.
 * @param knownNames - Every name in the quiz. An exact match for a different one is a wrong
 *   answer, not a typo: "Elisha" must not pass for "Elijah".
 */
export function isAnswerCorrect(typed: string, accepted: string[], knownNames: string[]): boolean {
  const guess = normalizeAnswer(typed);
  if (!guess) return false;

  const targets = accepted.map(normalizeAnswer);
  if (targets.includes(guess)) return true;
  if (knownNames.some(name => normalizeAnswer(name) === guess)) return false;

  // Numbers ("1 Samuel" / "2 Samuel") are never typos of each other.
  const digits = (text: string) => text.replace(/\D/g, '');
  return targets.some(target =>
    digits(target) === digits(guess) && editDistance(guess, target) <= allowedTypos(target.length)
  );
}
