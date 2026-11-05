import { describe, expect, it } from 'vitest';
import { findMatch } from './findMatch';

describe('findMatch', () => {
  it('matches part of the text, ignoring case', () => {
    expect(findMatch('Biang Biang Noodles', 'NOODLE')).toEqual({
      start: 12,
      end: 18,
    });
  });

  it('ignores accents in either the text or the query', () => {
    expect(findMatch('Döner Kebab', 'doner')).toEqual({ start: 0, end: 5 });
    expect(findMatch('Doner Kebab', 'döner')).toEqual({ start: 0, end: 5 });
    expect(findMatch('Käsespätzle', 'spatz')).toEqual({ start: 4, end: 9 });
  });

  it('ignores surrounding whitespace in the query', () => {
    expect(findMatch('Pho Bo', '  pho ')).toEqual({ start: 0, end: 3 });
  });

  it('treats a blank query as matching everything', () => {
    expect(findMatch('Lahmacun', '')).toEqual({ start: 0, end: 0 });
    expect(findMatch('Lahmacun', '   ')).toEqual({ start: 0, end: 0 });
  });

  it('returns null when there is no match', () => {
    expect(findMatch('Currywurst', 'ramen')).toBeNull();
  });
});
