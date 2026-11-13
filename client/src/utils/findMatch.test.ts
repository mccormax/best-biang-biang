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

  it('treats a query without letters or digits as matching everything', () => {
    expect(findMatch('Lahmacun', '')).toEqual({ start: 0, end: 0 });
    expect(findMatch('Lahmacun', '   ')).toEqual({ start: 0, end: 0 });
    expect(findMatch('Lahmacun', ' - ')).toEqual({ start: 0, end: 0 });
  });

  it('ignores punctuation and whitespace (FR-7)', () => {
    expect(findMatch("Xi'an Taste", 'xian')).toEqual({ start: 0, end: 5 });
    expect(findMatch('Brücken-Imbiss', 'brucken imbiss')).toEqual({
      start: 0,
      end: 14,
    });
    expect(findMatch('Biang Biang Noodles', 'biangbiang')).toEqual({
      start: 0,
      end: 11,
    });
  });

  it('treats "ß" as "ss" (FR-7)', () => {
    expect(findMatch('Kantstraße 88', 'strasse')).toEqual({
      start: 4,
      end: 10,
    });
    expect(findMatch('Kantstrasse 88', 'straße')).toEqual({
      start: 4,
      end: 11,
    });
  });

  it('highlights the whole "ß" when the match ends in its first "s"', () => {
    // "ß" folds to two characters, so a match can end halfway through it.
    expect(findMatch('Straße', 'stras')).toEqual({ start: 0, end: 5 });
  });

  it('returns null when there is no match', () => {
    expect(findMatch('Currywurst', 'ramen')).toBeNull();
  });
});
