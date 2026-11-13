import { describe, expect, it } from 'vitest';
import {
  averageScore,
  compareOfferings,
  hasAtMostOneDecimal,
} from '../src/services/ratings.js';

describe('averageScore', () => {
  it('is null without reviews', () => {
    expect(averageScore([])).toBeNull();
  });

  it('rounds the mean half up to one decimal place', () => {
    expect(averageScore([8, 9])).toBe(8.5);
    expect(averageScore([8, 8, 9])).toBe(8.3); // 8.333…
    expect(averageScore([8, 9, 9])).toBe(8.7); // 8.666…
    expect(averageScore([6.5, 7])).toBe(6.8); // 6.75
  });

  it('rounds exact halves up despite floating point', () => {
    // (8.6 + 8.7) / 2 is 8.649999999999999 in floating point.
    expect(averageScore([8.6, 8.7])).toBe(8.7);
  });
});

describe('compareOfferings', () => {
  const offering = (name: string, average: number | null, count: number) => ({
    restaurant: { name },
    average_score: average,
    review_count: count,
  });

  it('ranks by average, then review count, then name; unrated last', () => {
    const ranked = [
      offering('Unrated B', null, 0),
      offering('Few reviews', 8.5, 2),
      offering('Unrated A', null, 0),
      offering('Lower', 7, 10),
      offering('Bravo', 8.5, 4),
      offering('Alpha', 8.5, 4),
      offering('Best', 9.1, 1),
    ].sort(compareOfferings);

    expect(ranked.map((o) => o.restaurant.name)).toEqual([
      'Best',
      'Alpha',
      'Bravo',
      'Few reviews',
      'Lower',
      'Unrated A',
      'Unrated B',
    ]);
  });
});

describe('hasAtMostOneDecimal', () => {
  it.each([0, 7, 0.7, 8.5, 9.9, 10])('accepts %s', (score) => {
    expect(hasAtMostOneDecimal(score)).toBe(true);
  });

  it.each([8.55, 0.01, 9.99])('rejects %s', (score) => {
    expect(hasAtMostOneDecimal(score)).toBe(false);
  });
});
