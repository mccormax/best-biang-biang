import { Link } from 'react-router';
import type { AsyncState } from '../types/async';
import type { Dish, OfferingSummary } from '../types/api';
import { formatReviewCount } from '../utils/format';
import { biangCountOf, MIN_REVIEWS_TO_RANK } from '../utils/scores';
import { BiangCount } from './BiangCount';

interface OfferingListProps {
  dish: Dish;
  offerings: AsyncState<OfferingSummary[]>;
  /** Restaurant whose row to highlight, after a review was added for it. */
  highlightRestaurantId?: number;
  /** Opens "Choose a restaurant"; offered when nobody serves the dish yet. */
  onReview: () => void;
}

/**
 * The best offerings for a dish, in the order the API returns them (it ranks
 * them; the client never re-sorts, ADR-011), split into ranked offerings and
 * those without enough reviews yet (UI.md S2).
 */
export function OfferingList({
  dish,
  offerings,
  highlightRestaurantId,
  onReview,
}: OfferingListProps) {
  if (offerings.status === 'loading') {
    return (
      <p className="message" role="status">
        Loading restaurants…
      </p>
    );
  }

  if (offerings.status === 'error') {
    return (
      <p className="message message--error" role="alert">
        Couldn’t load restaurants for this dish. Please try again.
      </p>
    );
  }

  if (offerings.data.length === 0) {
    return (
      <div className="message">
        <p>No restaurants serve {dish.name} yet.</p>
        <button type="button" className="button" onClick={onReview}>
          Review this dish
        </button>
      </div>
    );
  }

  // The API lists ranked offerings first, so this keeps its order.
  const ranked = offerings.data.filter(
    (o) => o.review_count >= MIN_REVIEWS_TO_RANK,
  );
  const unranked = offerings.data.filter(
    (o) => o.review_count < MIN_REVIEWS_TO_RANK,
  );
  const row = (offering: OfferingSummary, rank?: number) => (
    <OfferingRow
      key={offering.id}
      offering={offering}
      rank={rank}
      highlighted={offering.restaurant.id === highlightRestaurantId}
    />
  );

  return (
    <>
      {ranked.length > 0 && (
        <ol className="offerings__list" aria-label="Ranked restaurants">
          {ranked.map((offering, index) => row(offering, index + 1))}
        </ol>
      )}
      {unranked.length > 0 && (
        <section
          className="offerings__unranked"
          aria-labelledby="unranked-heading"
        >
          <h3 id="unranked-heading">Not enough reviews yet</h3>
          <ul className="offerings__list">
            {unranked.map((offering) => row(offering))}
          </ul>
        </section>
      )}
      <p className="offerings__note">
        Scores run from 1 to 10, and 11 is biáng biáng: beyond the scale. We
        show the median score.
      </p>
    </>
  );
}

function OfferingRow({
  offering,
  rank,
  highlighted,
}: {
  offering: OfferingSummary;
  /** Only ranked offerings have one. */
  rank?: number;
  highlighted: boolean;
}) {
  const { restaurant, median_score: median, review_count: count } = offering;
  const classes = [
    'offering',
    rank === undefined && 'offering--unranked',
    highlighted && 'offering--highlighted',
  ].filter(Boolean);

  return (
    <li className={classes.join(' ')}>
      <Link className="offering__link" to={`/offerings/${offering.id}`}>
        <span className="offering__rank" aria-hidden="true">
          {rank}
        </span>
        <div className="offering__info">
          <p className="offering__restaurant">
            {restaurant.name}
            <BiangCount
              count={biangCountOf(offering.score_distribution)}
              variant="badge"
            />
          </p>
          {restaurant.address && (
            <p className="offering__address">{restaurant.address}</p>
          )}
          {rank === undefined && (
            <p className="offering__invite">
              Be one of the first to review it.
            </p>
          )}
        </div>
        <div className="offering__score">
          {median !== null && (
            <span className="offering__median">
              <span className="visually-hidden">Median score </span>
              {median}
            </span>
          )}
          <span className="offering__count">{formatReviewCount(count)}</span>
        </div>
        <span className="offering__chevron" aria-hidden="true">
          ›
        </span>
      </Link>
    </li>
  );
}
