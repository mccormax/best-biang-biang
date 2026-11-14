// Score rules and display rules shared by the screens (SPEC FR-2, FR-4;
// UI.md §5, §6). The server applies the same rules; these give users
// immediate feedback and decide how scores look.

export const MIN_SCORE = 1;
export const MAX_SCORE = 11;
/** Offerings with fewer reviews are listed but not ranked (SPEC FR-2). */
export const MIN_REVIEWS_TO_RANK = 3;
/** Scores up to this need text saying what was wrong (SPEC FR-4). */
export const MAX_SCORE_NEEDING_TEXT = 3;

const LABELS: Record<number, string> = {
  1: 'Chopsticks on strike',
  2: 'A sad plate',
  3: 'Needed more of… everything',
  4: 'Meh, with extra chili',
  5: 'Fine. Just fine.',
  6: 'Getting somewhere',
  7: 'Would order again',
  8: 'Properly good',
  9: 'Dreaming about it',
  10: 'Outstanding',
  11: 'Biáng biáng!!',
};

/** The playful label for a score (UI.md §6). */
export function scoreLabel(score: number): string {
  return LABELS[score] ?? '';
}

/** A whole-number score from 1 to 11, or null. */
export function parseScore(value: string | null | undefined): number | null {
  if (value == null || !/^\d{1,2}$/.test(value)) return null;
  const score = Number(value);
  return score >= MIN_SCORE && score <= MAX_SCORE ? score : null;
}

export function needsText(score: number): boolean {
  return score <= MAX_SCORE_NEEDING_TEXT;
}

export type BurstSize = 'puff' | 'pop' | 'burst' | 'double';

/** How big the biáng burst is for a score (UI.md §5). */
export function burstSize(score: number): BurstSize {
  if (score <= 4) return 'puff';
  if (score <= 7) return 'pop';
  if (score <= 10) return 'burst';
  return 'double';
}

/** The biáng biáng count: how many reviews scored 11 (SPEC FR-2). */
export function biangCountOf(
  distribution: { score: number; count: number }[],
): number {
  return distribution.find((entry) => entry.score === MAX_SCORE)?.count ?? 0;
}
