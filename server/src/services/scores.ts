import type { components } from '../types/api.gen.js';
import { compareNames } from './text.js';

type ScoreDistribution = components['schemas']['ScoreDistribution'];

export const MIN_SCORE = 1;
export const MAX_SCORE = 11;
/** Fewer reviews than this, and an offering isn't ranked (SPEC FR-2, ADR-010). */
export const MIN_REVIEWS_TO_RANK = 3;
/** Scores up to this need text saying what was wrong (SPEC FR-4). */
export const MAX_SCORE_NEEDING_TEXT = 3;

export interface ScoreSummary {
  review_count: number;
  mean_score: number | null;
  median_score: number | null;
  score_distribution: ScoreDistribution;
}

/**
 * Review count, mean, median and distribution of an offering's scores
 * (SPEC FR-2). Scores are whole numbers from 1 to 11.
 */
export function summarizeScores(scores: number[]): ScoreSummary {
  const sorted = [...scores].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    review_count: n,
    // Unrounded: it only breaks ties, and rounding would create new ones.
    mean_score: n === 0 ? null : sorted.reduce((sum, s) => sum + s, 0) / n,
    // The lower middle for an even count, so the median stays a whole
    // number: for 7, 8, 9, 10 it is 8 (index 1), not 8.5.
    median_score: n === 0 ? null : sorted[Math.ceil(n / 2) - 1],
    score_distribution: Array.from(
      { length: MAX_SCORE - MIN_SCORE + 1 },
      (_, i) => {
        const score = MIN_SCORE + i;
        return { score, count: sorted.filter((s) => s === score).length };
      },
    ),
  };
}

export interface Rankable {
  review_count: number;
  mean_score: number | null;
  median_score: number | null;
  restaurant: { name: string };
}

/** 0: ranked (3+ reviews), 1: not enough reviews yet (1–2), 2: unrated. */
export function rankGroup(offering: Pick<Rankable, 'review_count'>): number {
  if (offering.review_count >= MIN_REVIEWS_TO_RANK) return 0;
  return offering.review_count > 0 ? 1 : 2;
}

/**
 * Ranking order (SPEC FR-2): ranked offerings, then those with too few
 * reviews, then unrated ones. Within the first two groups: median, then
 * mean, then review count (each highest first), then restaurant name.
 * Unrated offerings are ordered by name.
 */
export function compareOfferings(a: Rankable, b: Rankable): number {
  return (
    rankGroup(a) - rankGroup(b) ||
    (b.median_score ?? 0) - (a.median_score ?? 0) ||
    (b.mean_score ?? 0) - (a.mean_score ?? 0) ||
    b.review_count - a.review_count ||
    compareNames(a.restaurant.name, b.restaurant.name)
  );
}
