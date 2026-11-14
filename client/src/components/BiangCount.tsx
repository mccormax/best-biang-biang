import { BiangMark } from './BiangMark';

/**
 * "𰻞 ×4": how many reviews scored 11 (UI.md §6). Renders nothing for 0.
 * Screen readers hear "4 biáng biáng reviews".
 */
export function BiangCount({
  count,
  showLabel = false,
}: {
  count: number;
  /** Also show the words "biáng biáng" (on S3). */
  showLabel?: boolean;
}) {
  if (count <= 0) return null;
  return (
    <span className="biang-count">
      <span aria-hidden="true">
        <BiangMark /> ×{count}
        {showLabel && ' biáng biáng'}
      </span>
      <span className="visually-hidden">
        {count} biáng biáng {count === 1 ? 'review' : 'reviews'}
      </span>
    </span>
  );
}
