import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { BiangBurst } from '../components/BiangBurst';
import { ScoreSlider } from '../components/ScoreSlider';
import type { Dish, Restaurant } from '../types/api';
import { scoreLabel } from '../utils/scores';
import { AtRestaurant, ReviewSubject } from './reviewFlow';
import { detailsStepPath, scoreStepPath } from './reviewPaths';
import type { ReviewFlowState } from './reviewFlow';

/** Pause after releasing the slider before S5 opens (UI.md S4, §5). */
export const AUTO_ADVANCE_MS = 1500;

/** S4 Review: score. */
export function ReviewScorePage() {
  return (
    <ReviewSubject>
      {(dish, restaurant) => <ScoreStep dish={dish} restaurant={restaurant} />}
    </ReviewSubject>
  );
}

function ScoreStep({
  dish,
  restaurant,
}: {
  dish: Dish;
  restaurant: Restaurant;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const flow = (location.state ?? {}) as ReviewFlowState;
  // "default" is the key of the entry the app was opened at.
  const startedInApp = flow.startedInApp ?? location.key !== 'default';
  const headingId = useId();

  const [score, setScore] = useState<number | null>(flow.score ?? null);
  const [burst, setBurst] = useState<{ score: number; play: number } | null>(
    null,
  );
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Don't move on after the user has left the page.
  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  function playBurst(chosen: number) {
    setBurst((previous) => ({
      score: chosen,
      play: (previous?.play ?? 0) + 1,
    }));
  }

  function goToDetails(chosen: number, state: ReviewFlowState = {}) {
    clearTimeout(advanceTimer.current);
    // Remember the score on this history entry, so Back (or "Change score")
    // from S5 shows it selected.
    navigate(scoreStepPath(dish.id, restaurant.id), {
      replace: true,
      state: { score: chosen, startedInApp } satisfies ReviewFlowState,
    });
    navigate(detailsStepPath(dish.id, restaurant.id, chosen), {
      state: { fromScoreStep: true, startedInApp, ...state },
    });
  }

  function handleRelease(chosen: number) {
    setScore(chosen);
    playBurst(chosen);
    clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(
      () => goToDetails(chosen),
      AUTO_ADVANCE_MS,
    );
  }

  function handleCancel() {
    if (score !== null && !window.confirm('Discard your review?')) return;
    clearTimeout(advanceTimer.current);
    if (startedInApp) navigate(-1);
    else navigate(`/dishes/${dish.id}`);
  }

  return (
    <article className="details review-step">
      <Link className="back-link" to={`/dishes/${dish.id}`}>
        ‹ {dish.name}
      </Link>
      <header className="details__header">
        <h2 id={headingId}>How was the {dish.name}?</h2>
        <AtRestaurant restaurant={restaurant} />
      </header>
      <p className="review-step__scope">
        Just the dish: not the service, price or wait.
      </p>

      <div className="score-display" aria-hidden="true">
        {score === null ? (
          <span className="score-display__prompt">Slide to score</span>
        ) : (
          <>
            {/* The burst is stamped onto the number itself. */}
            <span className="score-display__number">
              <span className="score-big">{score}</span>
              {burst && <BiangBurst key={burst.play} score={burst.score} />}
            </span>
            <span className="score-label">{scoreLabel(score)}</span>
          </>
        )}
      </div>

      <ScoreSlider
        score={score}
        labelledBy={headingId}
        onChange={setScore}
        onTouch={() => clearTimeout(advanceTimer.current)}
        onRelease={handleRelease}
      />

      <div className="form__actions">
        {score !== null && (
          <button
            type="button"
            className="button"
            onClick={() => goToDetails(score, { burst: true })}
          >
            Next
          </button>
        )}
        <button
          type="button"
          className="button button--quiet"
          onClick={handleCancel}
        >
          Cancel
        </button>
      </div>
    </article>
  );
}
