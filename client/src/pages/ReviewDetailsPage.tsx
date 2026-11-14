import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { failureOf } from '../api/http';
import { createReview } from '../api/reviews';
import { BiangBurst } from '../components/BiangBurst';
import { Field } from '../components/Field';
import { NotFoundMessage } from '../components/PageLayout';
import type { Dish, Restaurant } from '../types/api';
import type { Failure } from '../api/http';
import { needsText, parseScore, scoreLabel } from '../utils/scores';
import { AtRestaurant, ReviewSubject } from './reviewFlow';
import { scoreStepPath } from './reviewPaths';
import type { ReviewAddedState, ReviewFlowState } from './reviewFlow';

const TEXT_MAX_LENGTH = 2000;

/** S5 Review: details. The score comes from the URL (`?score=`). */
export function ReviewDetailsPage() {
  const [searchParams] = useSearchParams();
  const { dishId, restaurantId } = useParams();
  const score = parseScore(searchParams.get('score'));

  // Without a valid score, show S4 instead (UI.md §2).
  if (score === null) {
    return (
      <Navigate
        replace
        to={`/dishes/${dishId}/restaurants/${restaurantId}/review`}
      />
    );
  }
  return (
    <ReviewSubject>
      {(dish, restaurant) => (
        <DetailsStep
          key={score}
          dish={dish}
          restaurant={restaurant}
          score={score}
        />
      )}
    </ReviewSubject>
  );
}

function DetailsStep({
  dish,
  restaurant,
  score,
}: {
  dish: Dish;
  restaurant: Restaurant;
  score: number;
}) {
  const navigate = useNavigate();
  const flow = (useLocation().state ?? {}) as ReviewFlowState;
  const textRef = useRef<HTMLTextAreaElement>(null);
  const textId = useId();
  const countId = useId();

  const [text, setText] = useState('');
  const [textError, setTextError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<Failure>();

  const dishPath = `/dishes/${dish.id}`;
  const textRequired = needsText(score);

  function changeScore() {
    if (flow.fromScoreStep) {
      navigate(-1); // back to S4, which remembers the score
    } else {
      navigate(scoreStepPath(dish.id, restaurant.id), {
        replace: true,
        state: { score, startedInApp: false } satisfies ReviewFlowState,
      });
    }
  }

  function handleCancel() {
    if (text.trim() && !window.confirm('Discard your review?')) return;
    // Back past S4 to where the review started, if that's in this app.
    if (flow.fromScoreStep && flow.startedInApp) navigate(-2);
    else navigate(dishPath);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (textRequired && !text.trim()) {
      setTextError('Tell us what was wrong with the dish.');
      textRef.current?.focus();
      return;
    }
    setTextError(undefined);

    setSubmitting(true);
    setFailure(undefined);
    try {
      await createReview(dish.id, {
        restaurant_id: restaurant.id,
        score,
        // Optional fields are omitted rather than sent empty.
        ...(text.trim() && { text: text.trim() }),
      });
      const state: ReviewAddedState = { reviewedRestaurantId: restaurant.id };
      // Replace this entry, so Back from the rankings doesn't return to the
      // submitted form.
      navigate(dishPath, { state, replace: true });
    } catch (error) {
      setFailure(failureOf(error));
      setSubmitting(false);
    }
  }

  return (
    <article className="details review-step">
      <button type="button" className="back-link" onClick={changeScore}>
        ‹ Change score
      </button>
      <header className="details__header">
        <h2>{dish.name}</h2>
        <AtRestaurant restaurant={restaurant} />
      </header>

      <p className="score-display score-display--inline">
        <span className="score-big">{score}</span>
        <span className="score-label">{scoreLabel(score)}</span>
        {flow.burst && <BiangBurst score={score} />}
      </p>

      <form className="form" noValidate onSubmit={handleSubmit}>
        {failure === 'not-found' && <NotFoundMessage />}
        {failure && failure !== 'not-found' && (
          <p className="message message--error" role="alert">
            {failure === 'bad-request'
              ? 'Couldn’t save. Please check your input and try again.'
              : 'Something went wrong. Please try again.'}
          </p>
        )}

        <Field
          id={textId}
          label={
            textRequired
              ? 'What was wrong with the dish?'
              : 'Anything to add? (optional)'
          }
          error={textError}
          hint={
            <>
              <p id={countId} className="field__hint">
                {text.length} / {TEXT_MAX_LENGTH}
              </p>
              {textRequired && (
                <p className="field__note">
                  Was it the service, not the dish? We only rate dishes here, so
                  please tell the restaurant directly.
                </p>
              )}
            </>
          }
        >
          <textarea
            ref={textRef}
            id={textId}
            className="field__input field__textarea"
            rows={5}
            maxLength={TEXT_MAX_LENGTH}
            required={textRequired}
            value={text}
            aria-invalid={textError ? true : undefined}
            aria-describedby={
              textError ? `${textId}-error ${countId}` : countId
            }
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
