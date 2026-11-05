export interface MatchRange {
  /** Index of the first matched character in the original text. */
  start: number;
  /** Index just after the last matched character in the original text. */
  end: number;
}

/** Lower-cases a character and strips accents, so "Ö" compares equal to "o". */
function fold(char: string): string {
  return char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Finds `query` anywhere in `text`, ignoring case and accents.
 *
 * Returns the matched range in the original `text` (for highlighting), an
 * empty range for a blank query (everything matches), or null for no match.
 */
export function findMatch(text: string, query: string): MatchRange | null {
  const needle = Array.from(query.trim(), fold).join('');
  if (needle === '') return { start: 0, end: 0 };

  // Fold the text one character at a time, remembering where each folded
  // character came from so the match can be mapped back to the original.
  let haystack = '';
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const char of text) {
    const folded = fold(char);
    for (let i = 0; i < folded.length; i++) {
      starts.push(index);
      ends.push(index + char.length);
    }
    haystack += folded;
    index += char.length;
  }

  const position = haystack.indexOf(needle);
  if (position === -1) return null;
  return { start: starts[position], end: ends[position + needle.length - 1] };
}
