import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent, KeyboardEvent } from 'react';
import type { AsyncState } from '../types/async';
import type { Dish } from '../types/dish';
import { findMatch } from '../utils/findMatch';
import type { MatchRange } from '../utils/findMatch';

interface DishSearchProps {
  dishes: Dish[];
  status: AsyncState<unknown>['status'];
  onSelect: (dish: Dish) => void;
}

/**
 * Search box with a dropdown of dishes that narrows as the user types.
 * Follows the WAI-ARIA combobox pattern: arrow keys move the highlight,
 * Enter chooses it, Escape closes the list.
 */
export function DishSearch({ dishes, status, onSelect }: DishSearchProps) {
  const inputId = useId();
  const listboxId = useId();
  const listRef = useRef<HTMLUListElement>(null);

  const [query, setQuery] = useState('');
  const [chosenName, setChosenName] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // While the box still shows the chosen dish, reopening it lists every dish.
  const filterText = query === chosenName ? '' : query;
  const matches = dishes.flatMap((dish) => {
    const match = findMatch(dish.name, filterText);
    return match ? [{ dish, match }] : [];
  });
  const active = activeIndex < matches.length ? activeIndex : -1;
  const optionId = (dish: Dish) => `${listboxId}-option-${dish.id}`;
  const showList = isOpen && status === 'ready' && matches.length > 0;

  useEffect(() => {
    if (active >= 0) {
      listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [active]);

  function choose(dish: Dish) {
    setQuery(dish.name);
    setChosenName(dish.name);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelect(dish);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setQuery(value);
    setIsOpen(true);
    // Highlight the first match while typing, so Enter picks it.
    setActiveIndex(value.trim() ? 0 : -1);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    setIsOpen(true);
    event.target.select();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setActiveIndex(0);
        } else {
          setActiveIndex(Math.min(active + 1, matches.length - 1));
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (isOpen) setActiveIndex(Math.max(active - 1, 0));
        break;
      case 'Enter':
        if (isOpen && active >= 0) {
          event.preventDefault();
          choose(matches[active].dish);
        }
        break;
      case 'Escape':
        if (isOpen) {
          event.preventDefault();
          setIsOpen(false);
        }
        break;
    }
  }

  let message: string | null = null;
  if (isOpen && status === 'loading') message = 'Loading dishes…';
  if (isOpen && status === 'error')
    message = 'Couldn’t load dishes. Please try again later.';
  if (isOpen && status === 'ready' && matches.length === 0) {
    message = `No dishes match “${query.trim()}”.`;
  }

  return (
    <div className="dish-search">
      <label htmlFor={inputId} className="visually-hidden">
        Search for a dish
      </label>
      <svg className="dish-search__icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        id={inputId}
        className="dish-search__input"
        type="text"
        role="combobox"
        placeholder="Search for a dish, e.g. biang biang noodles"
        autoComplete="off"
        spellCheck={false}
        value={query}
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listboxId : undefined}
        aria-activedescendant={
          showList && active >= 0 ? optionId(matches[active].dish) : undefined
        }
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
      />

      {showList && (
        <ul
          id={listboxId}
          ref={listRef}
          className="dish-search__popup"
          role="listbox"
          aria-label="Dishes"
        >
          {matches.map(({ dish, match }, index) => (
            <li
              key={dish.id}
              id={optionId(dish)}
              role="option"
              aria-selected={index === active}
              className={`dish-search__option${index === active ? ' is-active' : ''}`}
              // Keep focus in the input so the click isn't preceded by a blur.
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => choose(dish)}
            >
              <span className="dish-search__name">
                <Highlight text={dish.name} match={match} />
              </span>
              {dish.description && (
                <span className="dish-search__description">
                  {dish.description}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {message && (
        <p
          className="dish-search__popup dish-search__message"
          role={status === 'error' ? 'alert' : 'status'}
        >
          {message}
        </p>
      )}
    </div>
  );
}

function Highlight({ text, match }: { text: string; match: MatchRange }) {
  if (match.start === match.end) return text;
  return (
    <>
      {text.slice(0, match.start)}
      <mark>{text.slice(match.start, match.end)}</mark>
      {text.slice(match.end)}
    </>
  );
}
