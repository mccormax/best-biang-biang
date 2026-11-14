import type { CSSProperties } from 'react';
import { burstSize } from '../utils/scores';
import { BiangMark } from './BiangMark';

/** Sparks flying out of the seal, by score (UI.md §5: grows with the score). */
function sparkCount(score: number): number {
  if (score <= 7) return 0;
  if (score <= 10) return 6 + (score - 8) * 3; // 6, 9, 12
  return 16;
}

/**
 * The biáng character bursting out when a score is set (UI.md §5), drawn as
 * a seal stamp: the character in white on a solid accent seal. Its size and
 * energy follow the score; 11 stamps two seals. Decorative: hidden from
 * screen readers, and still (no movement) under prefers-reduced-motion
 * (CSS). Give it a new `key` to play it again.
 */
export function BiangBurst({ score }: { score: number }) {
  const size = burstSize(score);
  const sparks = sparkCount(score);
  // 0 for 8 up to 1 for 10 and 11: scales the "burst" seal and its ring.
  const intensity = Math.min(1, Math.max(0, (score - 7) / 3));
  const seal = (key: number) => (
    <span key={key} className="burst__seal">
      <BiangMark />
    </span>
  );

  return (
    <span
      className={`burst burst--${size}`}
      style={{ '--intensity': intensity } as CSSProperties}
      aria-hidden="true"
    >
      {(size === 'burst' || size === 'double') && (
        <span className="burst__ring" />
      )}
      {Array.from({ length: sparks }, (_, i) => (
        <span
          key={`spark-${i}`}
          className="burst__spark"
          style={{ '--angle': `${(360 / sparks) * i}deg` } as CSSProperties}
        />
      ))}
      <span className="burst__seals">
        {size === 'double' ? [seal(0), seal(1)] : seal(0)}
      </span>
    </span>
  );
}
