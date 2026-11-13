import { compareNames } from './text.js';

/**
 * Mean of the scores rounded half up to one decimal place (SPEC FR-2), or
 * null when there are none.
 *
 * Computed in integer tenths, because floating-point arithmetic rounds some
 * halves the wrong way: (8.6 + 8.7) / 2 is 8.649999999999999, not 8.65.
 */
export function averageScore(scores: number[]): number | null {
  if (scores.length === 0) return null;
  const tenths = scores.reduce((sum, score) => sum + Math.round(score * 10), 0);
  // floor(tenths / n + 1/2), rearranged to stay in integers.
  const rounded = Math.floor(
    (2 * tenths + scores.length) / (2 * scores.length),
  );
  return rounded / 10;
}

export interface Rankable {
  average_score: number | null;
  review_count: number;
  restaurant: { name: string };
}

/**
 * Orders offerings by rounded average score (highest first), then review
 * count (highest first), then restaurant name. Unrated offerings come last.
 */
export function compareOfferings(a: Rankable, b: Rankable): number {
  if (a.average_score !== b.average_score) {
    if (a.average_score === null) return 1;
    if (b.average_score === null) return -1;
    return b.average_score - a.average_score;
  }
  return (
    b.review_count - a.review_count ||
    compareNames(a.restaurant.name, b.restaurant.name)
  );
}

/** Scores may have at most one decimal place (SPEC FR-4). */
export function hasAtMostOneDecimal(score: number): boolean {
  // Tolerance for binary floating point: 0.7 * 10 is 7.000000000000001.
  return Math.abs(score * 10 - Math.round(score * 10)) < 1e-9;
}
