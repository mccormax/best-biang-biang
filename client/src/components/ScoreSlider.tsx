import type { CSSProperties, PointerEvent } from 'react';
import { MAX_SCORE, MIN_SCORE, scoreLabel } from '../utils/scores';

interface ScoreSliderProps {
  /** null until the user first moves or touches it. */
  score: number | null;
  /** id of the visible heading that labels the slider. */
  labelledBy: string;
  onChange: (score: number) => void;
  /** The user touched the slider (cancels a pending move to the next step). */
  onTouch: () => void;
  /** The user let go: this sets the score. */
  onRelease: (score: number) => void;
}

const MIDDLE = Math.ceil((MIN_SCORE + MAX_SCORE) / 2);

/** How far along the scale a score is (0 to 1), for CSS positioning. */
function fraction(score: number) {
  return {
    '--fraction': (score - MIN_SCORE) / (MAX_SCORE - MIN_SCORE),
  } as CSSProperties;
}

/**
 * A 1 to 11 slider in whole steps (UI.md S4). A native range input, so arrow
 * keys, Home and End, snapping and screen-reader support come from the
 * browser; `aria-valuetext` adds the label ("8, Properly good").
 */
export function ScoreSlider({
  score,
  labelledBy,
  onChange,
  onTouch,
  onRelease,
}: ScoreSliderProps) {
  const value = score ?? MIDDLE;

  function handleChange(next: number) {
    // A light tick for each step, where supported (not in iOS Safari).
    navigator.vibrate?.(8);
    onChange(next);
  }

  return (
    <div
      className={`score-slider${score === null ? ' score-slider--untouched' : ''}`}
    >
      <input
        className="score-slider__input"
        type="range"
        min={MIN_SCORE}
        max={MAX_SCORE}
        step={1}
        value={value}
        style={fraction(value)}
        aria-labelledby={labelledBy}
        aria-valuetext={
          score === null ? 'Slide to score' : `${score}, ${scoreLabel(score)}`
        }
        onChange={(event) => handleChange(Number(event.target.value))}
        onPointerDown={onTouch}
        onPointerUp={(event: PointerEvent<HTMLInputElement>) =>
          // Releasing sets the score, even if the thumb didn't move.
          onRelease(Number(event.currentTarget.value))
        }
      />
      <div className="score-slider__ticks" aria-hidden="true">
        {Array.from({ length: MAX_SCORE - MIN_SCORE + 1 }, (_, i) => (
          <span key={i} style={fraction(MIN_SCORE + i)}>
            {MIN_SCORE + i}
          </span>
        ))}
      </div>
    </div>
  );
}
