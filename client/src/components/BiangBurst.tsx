import { burstSize } from '../utils/scores';
import { BiangMark } from './BiangMark';

/**
 * The biáng character bursting out when a score is set (UI.md §5). Its size
 * follows the score; 11 bursts two characters. Decorative: hidden from
 * screen readers, and still (no movement) under prefers-reduced-motion (CSS).
 * Give it a new `key` to play it again.
 */
export function BiangBurst({ score }: { score: number }) {
  const size = burstSize(score);
  return (
    <span className={`burst burst--${size}`} aria-hidden="true">
      <BiangMark />
      {size === 'double' && <BiangMark className="burst__second" />}
    </span>
  );
}
