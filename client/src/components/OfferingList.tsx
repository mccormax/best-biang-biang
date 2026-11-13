import type { AsyncState } from '../types/async';
import type { Dish, OfferingSummary } from '../types/api';

interface OfferingListProps {
  dish: Dish;
  offerings: AsyncState<OfferingSummary[]>;
}

/** Restaurants serving a dish, in the ranked order the API returns them. */
export function OfferingList({ dish, offerings }: OfferingListProps) {
  return (
    <section className="offerings" aria-labelledby="offerings-heading">
      <header className="offerings__header">
        <h2 id="offerings-heading">{dish.name}</h2>
        {dish.description && (
          <p className="offerings__description">{dish.description}</p>
        )}
      </header>
      <OfferingsBody dish={dish} offerings={offerings} />
    </section>
  );
}

function OfferingsBody({ dish, offerings }: OfferingListProps) {
  if (offerings.status === 'loading') {
    return (
      <p className="offerings__message" role="status">
        Loading restaurants…
      </p>
    );
  }

  if (offerings.status === 'error') {
    return (
      <p className="offerings__message offerings__message--error" role="alert">
        Couldn’t load restaurants for this dish. Please try again.
      </p>
    );
  }

  if (offerings.data.length === 0) {
    return (
      <p className="offerings__message">
        No restaurants serve {dish.name} yet.
      </p>
    );
  }

  return (
    <ol className="offerings__list">
      {offerings.data.map((offering, index) => (
        <OfferingRow key={offering.id} offering={offering} rank={index + 1} />
      ))}
    </ol>
  );
}

function OfferingRow({
  offering,
  rank,
}: {
  offering: OfferingSummary;
  rank: number;
}) {
  const {
    restaurant,
    average_score: averageScore,
    review_count: reviewCount,
  } = offering;
  const rated = averageScore !== null;

  return (
    <li className={`offering${rated ? '' : ' offering--unrated'}`}>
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
              {averageScore.toFixed(1)}
              <span className="offering__out-of">/10</span>
            </span>
            <span className="offering__count">
              {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
            </span>
          </>
        ) : (
          <span className="offering__count">No reviews yet</span>
        )}
      </div>
    </li>
  );
}
