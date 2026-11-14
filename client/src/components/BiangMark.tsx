/**
 * The biáng character (𰻞) as an image (UI.md §6): most fonts can't display
 * it, so the app draws it as SVG.
 *
 * PLACEHOLDER: this is a simple stand-in mark (a seal with noodle strokes),
 * not the real character. UI.md requires an SVG of 𰻞 that the project may
 * use: drawn for the project, or from a source whose license allows it.
 * Replace the drawing below once such an SVG is chosen; callers won't change.
 */
export function BiangMark({ className }: { className?: string }) {
  return (
    <svg
      className={`biang-mark${className ? ` ${className}` : ''}`}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="30" height="30" rx="7" fill="currentColor" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 10c3-2.5 6 2.5 9 0s6 2.5 9 0" />
        <path d="M7 16c3-2.5 6 2.5 9 0s6 2.5 9 0" />
        <path d="M7 22c3-2.5 6 2.5 9 0s6 2.5 9 0" />
      </g>
    </svg>
  );
}
