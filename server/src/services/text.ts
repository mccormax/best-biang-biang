/**
 * Normalizes text for search and duplicate detection (SPEC FR-7): ignores
 * case, accents and other diacritics, punctuation and whitespace, and treats
 * "ß" as "ss". For example, "Brücken-Imbiss" becomes "bruckenimbiss".
 */
export function normalize(text: string): string {
  return text
    .normalize('NFD') // split "ü" into "u" + a combining diaeresis
    .replace(/\p{M}/gu, '') // drop the combining marks
    .toLowerCase() // also turns the capital "ẞ" into "ß"
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]/gu, ''); // keep only letters and digits
}

/** Whether `query` occurs in `text` under the FR-7 rules; blank matches all. */
export function matches(text: string, query: string): boolean {
  return normalize(text).includes(normalize(query));
}

/** Compares names alphabetically, ignoring case and accents. */
export const compareNames = new Intl.Collator('en', { sensitivity: 'base' })
  .compare;
