import { describe, expect, it } from 'vitest';
import { checkScore } from './score';

describe('checkScore', () => {
  it.each([
    ['0', 0],
    ['7', 7],
    ['8.5', 8.5],
    [' 8,5 ', 8.5],
    ['10', 10],
    ['10.0', 10],
  ])('accepts %j', (input, score) => {
    expect(checkScore(input)).toEqual({ score });
  });

  it('requires a score', () => {
    expect(checkScore('  ')).toEqual({ error: 'Enter a score.' });
  });

  it.each(['11', '10.5', '-1', 'abc', '8.', '.5', '1e1'])(
    'rejects %j as out of range',
    (input) => {
      expect(checkScore(input)).toEqual({
        error: 'Score must be between 0 and 10.',
      });
    },
  );

  it('rejects more than one decimal place', () => {
    expect(checkScore('8.55')).toEqual({
      error: 'Use at most one decimal place.',
    });
  });
});
