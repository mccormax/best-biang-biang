import { Link } from 'react-router';
import type { AsyncState } from '../types/async';
import type { Dish, OfferingSummary } from '../types/api';
import { formatReviewCount, formatScore } from '../utils/format';

interface OfferingListProps {
  dish: Dish;
  offerings: AsyncState<OfferingSummary[]>;
  /** Restaurant whose row to highlight, after a review was added for it. */
  highlightRestaurantId?: number;
  /** Opens "Choose a restaurant"; offered when nobody serves the dish yet. */
  onReview: () => void;
}

/** Restaurants serving a dish, in the ranked order the API returns them. */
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

  return (
    <ol className="offerings__list">
      {offerings.data.map((offering, index) => (
        <OfferingRow
          key={offering.id}
          offering={offering}
          rank={index + 1}
          highlighted={offering.restaurant.id === highlightRestaurantId}
        />
      ))}
    </ol>
  );
}

function OfferingRow({
  offering,
  rank,
  highlighted,
}: {
  offering: OfferingSummary;
  rank: number;
  highlighted: boolean;
}) {
  const {
    restaurant,
    average_score: averageScore,
    review_count: reviewCount,
  } = offering;
  const rated = averageScore !== null;
  const classes = [
    'offering',
    rated ? '' : 'offering--unrated',
    highlighted ? 'offering--highlighted' : '',
  ].filter(Boolean);

  return (
    <li className={classes.join(' ')}>
      <Link className="offering__link" to={`/offerings/${offering.id}`}>
        {/* Unrated offerings come last, so the position is the rank among rated ones. */}
        <span className="offering__rank" aria-hidden="true">
          {rated ? rank : '–'}
        </span>
        <div className="offering__info">
          <h3 className="offering__restaurant">{restaurant.name}</h3>
          {restaurant.address && (
            <p className="offering__address">{restaurant.address}</p>
          )}
        </div>
        <div className="offering__score">
          {rated ? (
            <>
              <span className="offering__average">
                {formatScore(averageScore)}
                <span className="offering__out-of">/10</span>
              </span>
              <span className="offering__count">
                {formatReviewCount(reviewCount)}
              </span>
            </>
          ) : (
            <span className="offering__count">No reviews yet</span>
          )}
        </div>
        <span className="offering__chevron" aria-hidden="true">
          ›
        </span>
      </Link>
    </li>
  );
}
