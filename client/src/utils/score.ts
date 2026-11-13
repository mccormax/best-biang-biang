export type ScoreCheck = { score: number } | { error: string };

/**
 * Checks a score typed by the user (UI.md §4): required, 0 to 10, at most one
 * decimal place. Accepts a decimal comma as well as a point, as German
 * keyboards offer one. The server checks the same rules again.
 */
export function checkScore(input: string): ScoreCheck {
  const text = input.trim().replace(',', '.');
  if (text === '') return { error: 'Enter a score.' };
  if (!/^\d+(\.\d+)?$/.test(text) || Number(text) > 10) {
    return { error: 'Score must be between 0 and 10.' };
  }
  if (/\.\d{2,}$/.test(text)) {
    return { error: 'Use at most one decimal place.' };
  }
  return { score: Number(text) };
}
