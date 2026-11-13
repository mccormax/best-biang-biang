export interface MatchRange {
  /** Index of the first matched character in the original text. */
  start: number;
  /** Index just after the last matched character in the original text. */
  end: number;
}

/**
 * Normalizes one character under the text matching rules (SPEC FR-7): case
 * and accents are ignored, "ß" becomes "ss", and punctuation and whitespace
 * disappear. So "Ö" becomes "o" and "-" becomes "". The server applies the
 * same rules to whole strings (server/src/services/text.ts).
 */
function fold(char: string): string {
  return char
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/**
 * Finds `query` anywhere in `text` under the text matching rules (FR-7).
 *
 * Returns the matched range in the original `text` (for highlighting), an
 * empty range for a query with no letters or digits (everything matches), or
 * null for no match.
 */
export function findMatch(text: string, query: string): MatchRange | null {
  const needle = Array.from(query, fold).join('');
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
