import { describe, expect, it } from 'vitest';
import { formatDate, formatReviewCount, formatScore, parseId } from './format';

describe('display rules', () => {
  it('shows scores with one decimal place', () => {
    expect(formatScore(8)).toBe('8.0');
    expect(formatScore(8.7)).toBe('8.7');
    expect(formatScore(10)).toBe('10.0');
  });

  it('pluralizes review counts', () => {
    expect(formatReviewCount(1)).toBe('1 review');
    expect(formatReviewCount(14)).toBe('14 reviews');
  });

  it('formats dates as day, short month and year', () => {
    expect(formatDate('2026-11-12T12:00:00Z')).toBe('12 Nov 2026');
  });
});

describe('parseId', () => {
  it('accepts positive integers', () => {
    expect(parseId('1')).toBe(1);
    expect(parseId('42')).toBe(42);
  });

  it.each(['0', '-1', '1.5', 'abc', '01', '', undefined])(
    'rejects %s',
    (value) => {
      expect(parseId(value)).toBeNull();
    },
  );
});
