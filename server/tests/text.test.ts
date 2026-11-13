import { describe, expect, it } from 'vitest';
import { matches, normalize } from '../src/services/text.js';

describe('normalize (SPEC FR-7)', () => {
  it.each([
    ["Xi'an Taste", 'xiantaste'],
    ['Döner Kebab', 'donerkebab'],
    ['Brücken-Imbiss', 'bruckenimbiss'],
    ['Kantstraße 88', 'kantstrasse88'],
    ['KANTSTRAẞE 88', 'kantstrasse88'],
  ])('%s → %s', (text, normalized) => {
    expect(normalize(text)).toBe(normalized);
  });

  it('normalizes text with no letters or digits to empty', () => {
    expect(normalize(' -!? ')).toBe('');
  });
});

describe('matches', () => {
  it('finds the query anywhere, under the normalization rules', () => {
    expect(matches("Xi'an Taste", 'xian')).toBe(true);
    expect(matches('Brücken-Imbiss', 'brucken imbiss')).toBe(true);
    expect(matches('Döner Kebab', 'ramen')).toBe(false);
  });

  it('matches everything for a query that normalizes to empty', () => {
    expect(matches('Lahmacun', '')).toBe(true);
    expect(matches('Lahmacun', ' - ')).toBe(true);
  });
});
