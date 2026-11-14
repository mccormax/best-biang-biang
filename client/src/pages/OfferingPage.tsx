import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { failureOf, isAbort } from '../api/http';
import { getOffering } from '../api/offerings';
import { BiangCount } from '../components/BiangCount';
import { NotFoundPage, PageLayout } from '../components/PageLayout';
import { ScoreHistogram } from '../components/ScoreHistogram';
import type { Offering } from '../types/api';
import { formatDate, formatReviewCount, parseId } from '../utils/format';
import { biangCountOf, scoreLabel } from '../utils/scores';

type OfferingState =
  | { status: 'loading' }
  | { status: 'ready'; data: Offering }
  | { status: 'not-found' }
  | { status: 'error' };

/** S3 Offering details. */
export function OfferingPage() {
  const offeringId = parseId(useParams().offeringId);
  if (offeringId === null) return <NotFoundPage />;
  return <OfferingDetails key={offeringId} offeringId={offeringId} />;
}

function OfferingDetails({ offeringId }: { offeringId: number }) {
  const [offering, setOffering] = useState<OfferingState>({
    status: 'loading',
  });

  useEffect(() => {
    const controller = new AbortController();
    getOffering(offeringId, controller.signal).then(
      (data) => setOffering({ status: 'ready', data }),
      (error: unknown) => {
        if (isAbort(error)) return;
        setOffering({
          status: failureOf(error) === 'not-found' ? 'not-found' : 'error',
        });
      },
    );
    return () => controller.abort();
  }, [offeringId]);

  if (offering.status === 'not-found') return <NotFoundPage />;

  return (
    <PageLayout>
      {offering.status === 'loading' && (
        <p className="message" role="status">
          Loading reviews…
        </p>
      )}
      {offering.status === 'error' && (
        <p className="message message--error" role="alert">
          Something went wrong. Please try again.
        </p>
      )}
      {offering.status === 'ready' && <Details offering={offering.data} />}
    </PageLayout>
  );
}

function Details({ offering }: { offering: Offering }) {
  const { dish, restaurant, reviews, median_score: median } = offering;
  const reviewPath = `/dishes/${dish.id}/restaurants/${restaurant.id}/review`;

  return (
    <article className="details">
      <Link className="back-link" to={`/dishes/${dish.id}`}>
        ‹ {dish.name}
      </Link>
      <header className="details__header">
        <h2>{restaurant.name}</h2>
        {restaurant.address && (
          <p className="details__address">{restaurant.address}</p>
        )}
      </header>

      {median === null ? (
        <p className="details__empty">
          No reviews yet. Be the first to review it.
        </p>
      ) : (
        <section className="details__summary" aria-label="Score summary">
          <p className="details__median">
            <span className="score-big">
              <span className="visually-hidden">Median score </span>
              {median}
            </span>
            <span className="score-label">{scoreLabel(median)}</span>
          </p>
          <p className="details__counts">
            {formatReviewCount(offering.review_count)}
            <BiangCount
              count={biangCountOf(offering.score_distribution)}
              showLabel
            />
          </p>
          <ScoreHistogram distribution={offering.score_distribution} />
        </section>
      )}

      <Link className="button" to={reviewPath}>
        Write a review
      </Link>

      {reviews.length > 0 && (
        <section aria-label="Reviews">
          <ol className="reviews">
            {reviews.map((review) => (
              <li key={review.id} className="review">
                <p className="review__meta">
                  <span className="review__score">{review.score}</span>
                  <span className="review__label">
                    {scoreLabel(review.score)}
                  </span>
                  <time dateTime={review.created_at}>
                    {formatDate(review.created_at)}
                  </time>
                </p>
                {review.text && <p className="review__text">{review.text}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
