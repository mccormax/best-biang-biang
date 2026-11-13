import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { failureOf, isAbort } from '../api/http';
import { getRestaurant } from '../api/restaurants';
import { createReview } from '../api/reviews';
import { useDishes } from '../components/dishesContext';
import { Field } from '../components/Field';
import {
  NotFoundMessage,
  NotFoundPage,
  PageLayout,
} from '../components/PageLayout';
import type { Dish, Restaurant } from '../types/api';
import { parseId } from '../utils/format';
import { checkScore } from '../utils/score';
import type { ReviewAddedState } from './DishPage';

const TEXT_MAX_LENGTH = 2000;

type RestaurantState =
  | { status: 'loading' }
  | { status: 'ready'; data: Restaurant }
  | { status: 'not-found' }
  | { status: 'error' };

/** S4 Write a review, for the dish and restaurant in the URL. */
export function ReviewPage() {
  const params = useParams();
  const dishId = parseId(params.dishId);
  const restaurantId = parseId(params.restaurantId);
  const dishes = useDishes();

  if (dishId === null || restaurantId === null) return <NotFoundPage />;
  const dish =
    dishes.status === 'ready'
      ? dishes.data.find((d) => d.id === dishId)
      : undefined;
  if (dishes.status === 'ready' && !dish) return <NotFoundPage />;

  return (
    <ReviewLoader
      key={restaurantId}
      dish={dish}
      dishesFailed={dishes.status === 'error'}
      restaurantId={restaurantId}
    />
  );
}

function ReviewLoader({
  dish,
  dishesFailed,
  restaurantId,
}: {
  dish: Dish | undefined;
  dishesFailed: boolean;
  restaurantId: number;
}) {
  const [restaurant, setRestaurant] = useState<RestaurantState>({
    status: 'loading',
  });

  useEffect(() => {
    const controller = new AbortController();
    getRestaurant(restaurantId, controller.signal).then(
      (data) => setRestaurant({ status: 'ready', data }),
      (error: unknown) => {
        if (isAbort(error)) return;
        setRestaurant({
          status: failureOf(error) === 'not-found' ? 'not-found' : 'error',
        });
      },
    );
    return () => controller.abort();
  }, [restaurantId]);

  if (restaurant.status === 'not-found') return <NotFoundPage />;

  let content;
  if (dishesFailed || restaurant.status === 'error') {
    content = (
      <p className="message message--error" role="alert">
        Something went wrong. Please try again.
      </p>
    );
  } else if (!dish || restaurant.status === 'loading') {
    content = (
      <p className="message" role="status">
        Loading…
      </p>
    );
  } else {
    content = <ReviewForm dish={dish} restaurant={restaurant.data} />;
  }
  return <PageLayout>{content}</PageLayout>;
}

function ReviewForm({
  dish,
  restaurant,
}: {
  dish: Dish;
  restaurant: Restaurant;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const scoreRef = useRef<HTMLInputElement>(null);
  const scoreId = useId();
  const textId = useId();
  const countId = useId();

  const [score, setScore] = useState('');
  const [text, setText] = useState('');
  const [scoreError, setScoreError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<
    'bad-request' | 'not-found' | 'failed'
  >();

  const dishPath = `/dishes/${dish.id}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const checked = checkScore(score);
    if ('error' in checked) {
      setScoreError(checked.error);
      scoreRef.current?.focus();
      return;
    }
    setScoreError(undefined);

    setSubmitting(true);
    setFailure(undefined);
    try {
      await createReview(dish.id, {
        restaurant_id: restaurant.id,
        score: checked.score,
        // Optional fields are omitted rather than sent empty.
        ...(text.trim() && { text: text.trim() }),
      });
      const state: ReviewAddedState = { reviewedRestaurantId: restaurant.id };
      // Replace this entry, so Back from the rankings doesn't return to a
      // form that has already been submitted.
      navigate(dishPath, { state, replace: true });
    } catch (error) {
      setFailure(failureOf(error));
      setSubmitting(false);
    }
  }

  function handleCancel() {
    const entered = score.trim() !== '' || text.trim() !== '';
    if (entered && !window.confirm('Discard your review?')) return;
    // "default" means this page was opened directly, with nowhere to go back to.
    if (location.key === 'default') navigate(dishPath);
    else navigate(-1);
  }

  return (
    <article className="details">
      <Link className="back-link" to={dishPath}>
        ‹ {dish.name}
      </Link>
      <header className="details__header">
        <h2>Review {dish.name}</h2>
        <p className="details__address">
          at {restaurant.name}
          {restaurant.address && `, ${restaurant.address}`}
        </p>
      </header>

      <form className="form" noValidate onSubmit={handleSubmit}>
        {failure === 'not-found' && <NotFoundMessage />}
        {failure && failure !== 'not-found' && (
          <p className="message message--error" role="alert">
            {failure === 'bad-request'
              ? 'Couldn’t save. Please check your input and try again.'
              : 'Something went wrong. Please try again.'}
          </p>
        )}

        <Field id={scoreId} label="Score (0–10)" error={scoreError}>
          <input
            ref={scoreRef}
            id={scoreId}
            className="field__input field__input--score"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 8.5"
            value={score}
            aria-invalid={scoreError ? true : undefined}
            aria-describedby={scoreError ? `${scoreId}-error` : undefined}
            onChange={(event) => setScore(event.target.value)}
          />
        </Field>

        <Field
          id={textId}
          label="Your review (optional)"
          hint={
            <p id={countId} className="field__hint">
              {text.length} / {TEXT_MAX_LENGTH}
            </p>
          }
        >
          <textarea
            id={textId}
            className="field__input field__textarea"
            rows={5}
            maxLength={TEXT_MAX_LENGTH}
            value={text}
            aria-describedby={countId}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>

        <div className="form__actions">
          <button type="submit" className="button" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit review'}
          </button>
          <button
            type="button"
            className="button button--quiet"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </article>
  );
}
