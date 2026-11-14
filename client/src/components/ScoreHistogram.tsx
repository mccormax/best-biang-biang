import type { components } from '../types/api.gen';
import { formatReviewCount } from '../utils/format';
import { BiangMark } from './BiangMark';

type ScoreDistribution = components['schemas']['ScoreDistribution'];

/**
 * One bar per score from 1 to 11, including empty ones (UI.md S3). The bars
 * are visual only; screen readers get the same numbers as a list.
 */
export function ScoreHistogram({
  distribution,
}: {
  distribution: ScoreDistribution;
}) {
  const highest = Math.max(1, ...distribution.map((entry) => entry.count));

  return (
    <figure className="histogram" aria-label="Score distribution">
      <div className="histogram__bars" aria-hidden="true">
        {distribution.map(({ score, count }) => (
          <div key={score} className="histogram__column">
            <div className="histogram__track">
              <div
                className={`histogram__bar${score === 11 ? ' histogram__bar--biang' : ''}`}
                style={{ height: `${(count / highest) * 100}%` }}
              />
            </div>
            <span className="histogram__score">
              {score === 11 ? <BiangMark /> : score}
            </span>
          </div>
        ))}
      </div>
      <ul className="visually-hidden">
        {distribution.map(({ score, count }) => (
          <li key={score}>
            {score}: {count === 0 ? '0 reviews' : formatReviewCount(count)}
          </li>
        ))}
      </ul>
    </figure>
  );
}
