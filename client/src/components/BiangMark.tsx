import { BIANG_PATHS } from './biangGlyph';

/**
 * One biáng character (𰻞) as an image (UI.md §6): most fonts can't display
 * it. Used alone as the brand mark and in the burst for scores 1 to 10.
 * Decorative: hidden from screen readers.
 */
export function BiangMark({ className }: { className?: string }) {
  return (
    <svg
      className={`biang-mark${className ? ` ${className}` : ''}`}
      viewBox="0 0 1000 1000"
      aria-hidden="true"
      focusable="false"
    >
      {BIANG_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

/**
 * Two characters, 𰻞𰻞: "biáng biáng" (UI.md §6). Wherever the glyph means
 * biáng biáng it is doubled; a single one never stands for it.
 */
export function BiangPair({ className }: { className?: string }) {
  return (
    <span className={`biang-pair${className ? ` ${className}` : ''}`}>
      <BiangMark />
      <BiangMark />
    </span>
  );
}
