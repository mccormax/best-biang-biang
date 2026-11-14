import { describe, expect, it } from 'vitest';
import {
  compareOfferings,
  rankGroup,
  summarizeScores,
} from '../src/services/scores.js';

describe('summarizeScores (SPEC FR-2)', () => {
  it('has no mean or median without reviews, and an all-zero distribution', () => {
    const summary = summarizeScores([]);
    expect(summary).toMatchObject({
      review_count: 0,
      mean_score: null,
      median_score: null,
    });
    expect(summary.score_distribution).toHaveLength(11);
    expect(summary.score_distribution.every((e) => e.count === 0)).toBe(true);
  });

  it('takes the middle score for an odd count', () => {
    expect(summarizeScores([9, 3, 8]).median_score).toBe(8);
  });

  it('takes the lower middle score for an even count', () => {
    expect(summarizeScores([10, 7, 9, 8]).median_score).toBe(8);
    expect(summarizeScores([11, 2]).median_score).toBe(2);
  });

  it('keeps the mean unrounded', () => {
    expect(summarizeScores([8, 8, 9]).mean_score).toBeCloseTo(8.3333333, 6);
  });

  it('counts each score from 1 to 11, adding up to the review count', () => {
    const { score_distribution, review_count } = summarizeScores([
      11, 8, 8, 1, 11, 11,
    ]);
    expect(score_distribution.map((e) => e.score)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect(score_distribution.map((e) => e.count)).toEqual([
      1, 0, 0, 0, 0, 0, 0, 2, 0, 0, 3,
    ]);
    expect(score_distribution.reduce((sum, e) => sum + e.count, 0)).toBe(
      review_count,
    );
  });
});

describe('rankGroup', () => {
  it.each([
    [0, 2],
    [1, 1],
    [2, 1],
    [3, 0],
    [40, 0],
  ])('%i reviews → group %i', (count, group) => {
    expect(rankGroup({ review_count: count })).toBe(group);
  });
});

describe('compareOfferings', () => {
  const offering = (name: string, scores: number[]) => ({
    restaurant: { name },
    ...summarizeScores(scores),
  });

  it('ranks in groups, then by median, mean, count and name', () => {
    const ranked = [
      offering('Unrated B', []),
      offering('Few, high', [11, 11]),
      offering('Unrated A', []),
      offering('Median 8, lower mean', [3, 8, 8, 9]),
      offering('Median 8, higher mean', [7, 8, 9, 10]),
      offering('Median 9', [8, 9, 9]),
      offering('Few, low', [6]),
      offering('Bravo', [8, 8, 8]),
      offering('Alpha', [8, 8, 8]),
      offering('Same, more reviews', [8, 8, 8, 8]),
    ].sort(compareOfferings);

    expect(ranked.map((o) => o.restaurant.name)).toEqual([
      'Median 9',
      'Median 8, higher mean', // mean 8.5
      'Same, more reviews', // mean 8, 4 reviews
      'Alpha', // mean 8, 3 reviews; then by name
      'Bravo',
      'Median 8, lower mean', // mean 7
      'Few, high', // fewer than 3 reviews, however good
      'Few, low',
      'Unrated A',
      'Unrated B',
    ]);
  });
});
