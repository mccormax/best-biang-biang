import { BiangPair } from './BiangMark';

/**
 * "𰻞𰻞 ×4": how many reviews scored 11 (UI.md §6). Renders nothing for 0.
 * Screen readers hear "4 biáng biáng reviews".
 */
export function BiangCount({
  count,
  variant = 'inline',
}: {
  count: number;
  /** `badge`: a pill beside the restaurant name (S2); `inline`: after the review count (S3). */
  variant?: 'badge' | 'inline';
}) {
  if (count <= 0) return null;
  return (
    <span className={`biang-count biang-count--${variant}`}>
      <span aria-hidden="true">
        <BiangPair /> ×{count}
      </span>
      <span className="visually-hidden">
        {count} biáng biáng {count === 1 ? 'review' : 'reviews'}
      </span>
    </span>
  );
}
