import { describe, expect, it } from 'vitest';
import { burstSize, needsText, parseScore, scoreLabel } from './scores';

describe('score rules', () => {
  it('labels every score from 1 to 11', () => {
    expect(scoreLabel(1)).toBe('Chopsticks on strike');
    expect(scoreLabel(8)).toBe('Properly good');
    expect(scoreLabel(11)).toBe('Biáng biáng!!');
  });

  it.each([
    ['1', 1],
    ['8', 8],
    ['11', 11],
  ])('parses %j', (value, score) => {
    expect(parseScore(value)).toBe(score);
  });

  it.each(['0', '12', '8.5', 'abc', '', null, undefined])(
    'rejects %j',
    (value) => {
      expect(parseScore(value)).toBeNull();
    },
  );

  it('requires text for scores of 1 to 3', () => {
    expect([1, 2, 3, 4, 11].map(needsText)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it('sizes the burst by score', () => {
    expect([1, 4, 5, 7, 8, 10, 11].map(burstSize)).toEqual([
      'puff',
      'puff',
      'pop',
      'pop',
      'burst',
      'burst',
      'double',
    ]);
  });
});
