import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, MouseEvent } from 'react';
import { failureOf, isAbort } from '../api/http';
import { createRestaurant, searchRestaurants } from '../api/restaurants';
import type { Restaurant } from '../types/api';
import { findMatch } from '../utils/findMatch';
import { Field } from './Field';
import { Highlight } from './Highlight';

/** Pause in typing before searching (UI.md D1). */
export const SEARCH_DELAY_MS = 250;

const NAME_MAX_LENGTH = 100;
const ADDRESS_MAX_LENGTH = 200;

interface RestaurantDialogProps {
  open: boolean;
  onClose: () => void;
  onChoose: (restaurant: Restaurant) => void;
}

/**
 * D1 Choose a restaurant: a modal dialog to find, or add, the restaurant to
 * review. Uses the native `<dialog>` element, which makes the page behind it
 * inert, keeps focus inside, and closes on Escape.
 */
export function RestaurantDialog({
  open,
  onClose,
  onChoose,
}: RestaurantDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // React describes what should be shown; the dialog's own methods make it
  // modal, so they are called from an effect when `open` changes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    // Fires however the dialog closed: ✕, Escape, backdrop or close().
    onClose();
    openerRef.current?.focus();
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // The content fills the dialog box, so a click on the <dialog> element
    // itself is a click on the backdrop outside it.
    if (event.target === event.currentTarget) dialogRef.current?.close();
  }

  function choose(restaurant: Restaurant) {
    dialogRef.current?.close();
    onChoose(restaurant);
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={handleClick}
    >
      {/* Rendered only while open, so each opening starts afresh. */}
      {open && (
        <RestaurantChooser
          titleId={titleId}
          onChoose={choose}
          onDismiss={() => dialogRef.current?.close()}
        />
      )}
    </dialog>
  );
}

type Step =
  | { kind: 'search' }
  | { kind: 'add' }
  | { kind: 'existing'; restaurant: Restaurant };

function RestaurantChooser({
  titleId,
  onChoose,
  onDismiss,
}: {
  titleId: string;
  onChoose: (restaurant: Restaurant) => void;
  onDismiss: () => void;
}) {
  const [step, setStep] = useState<Step>({ kind: 'search' });
  // Kept here so "Back to search" returns to the previous text.
  const [query, setQuery] = useState('');

  const title =
    step.kind === 'search' ? 'Which restaurant?' : 'Add a restaurant';

  return (
    <div className="dialog__content">
      <header className="dialog__header">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="dialog__close"
          aria-label="Close"
          onClick={onDismiss}
        >
          ✕
        </button>
      </header>

      {step.kind === 'search' && (
        <RestaurantSearch
          query={query}
          onQueryChange={setQuery}
          onChoose={onChoose}
          onAdd={() => setStep({ kind: 'add' })}
        />
      )}
      {step.kind === 'add' && (
        <AddRestaurantForm
          initialName={query.trim()}
          onBack={() => setStep({ kind: 'search' })}
          onAdded={(restaurant, created) =>
            created
              ? onChoose(restaurant)
              : setStep({ kind: 'existing', restaurant })
          }
        />
      )}
      {step.kind === 'existing' && (
        <ExistingRestaurant
          restaurant={step.restaurant}
          onReview={() => onChoose(step.restaurant)}
          onBack={() => setStep({ kind: 'search' })}
        />
      )}
    </div>
  );
}

// ---------- Search ----------

interface SearchResult {
  /** The query these results are for. */
  query: string;
  state: { status: 'ready'; items: Restaurant[] } | { status: 'error' };
}

type Option =
  | { kind: 'restaurant'; restaurant: Restaurant }
  | { kind: 'add'; name: string };

function RestaurantSearch({
  query,
  onQueryChange,
  onChoose,
  onAdd,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  onChoose: (restaurant: Restaurant) => void;
  onAdd: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const listboxId = useId();
  const [result, setResult] = useState<SearchResult | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trimmed = query.trim();

  // Focus the box when returning from "Add" (the dialog focuses it on opening).
  useEffect(() => inputRef.current?.focus(), []);

  // Search after the user pauses typing. Each new query cancels the pending
  // timer and any request in flight, so results never arrive out of order.
  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchRestaurants(trimmed, controller.signal).then(
        (items) =>
          setResult({ query: trimmed, state: { status: 'ready', items } }),
        (error: unknown) => {
          if (!isAbort(error))
            setResult({ query: trimmed, state: { status: 'error' } });
        },
      );
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Until new results arrive, keep showing the previous ones.
  const items =
    trimmed && result?.state.status === 'ready' ? result.state.items : [];
  const failed = result?.query === trimmed && result.state.status === 'error';
  const options: Option[] = trimmed
    ? [
        ...items.map((restaurant) => ({
          kind: 'restaurant' as const,
          restaurant,
        })),
        { kind: 'add', name: trimmed },
      ]
    : [];
  const active = Math.min(activeIndex, options.length - 1);
  const optionId = (index: number) => `${listboxId}-${index}`;

  function choose(option: Option) {
    if (option.kind === 'add') onAdd();
    else onChoose(option.restaurant);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (options.length === 0) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(Math.min(active + 1, options.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(Math.max(active - 1, 0));
        break;
      case 'Enter':
        event.preventDefault();
        choose(options[active]);
        break;
    }
  }

  return (
    <div className="restaurant-search">
      {failed && (
        <p className="message message--error" role="alert">
          Something went wrong. Please try again.
        </p>
      )}
      <label htmlFor={inputId} className="visually-hidden">
        Search for a restaurant
      </label>
      <input
        ref={inputRef}
        id={inputId}
        data-autofocus
        className="field__input"
        type="text"
        role="combobox"
        placeholder="Restaurant name"
        autoComplete="off"
        spellCheck={false}
        maxLength={NAME_MAX_LENGTH}
        value={query}
        aria-autocomplete="list"
        aria-expanded={options.length > 0}
        aria-controls={options.length > 0 ? listboxId : undefined}
        aria-activedescendant={
          options.length > 0 ? optionId(active) : undefined
        }
        onChange={(event) => {
          onQueryChange(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />
      {options.length > 0 && (
        <ul
          id={listboxId}
          className="restaurant-search__options"
          role="listbox"
          aria-label="Restaurants"
        >
          {options.map((option, index) => (
            <li
              key={
                option.kind === 'add'
                  ? 'add'
                  : `restaurant-${option.restaurant.id}`
              }
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              className={`restaurant-search__option${index === active ? ' is-active' : ''}${option.kind === 'add' ? ' restaurant-search__option--add' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => choose(option)}
            >
              {option.kind === 'add' ? (
                <>+ Add “{option.name}” as a new restaurant</>
              ) : (
                <RestaurantOption
                  restaurant={option.restaurant}
                  query={trimmed}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RestaurantOption({
  restaurant,
  query,
}: {
  restaurant: Restaurant;
  query: string;
}) {
  const match = findMatch(restaurant.name, query);
  return (
    <>
      <span className="restaurant-search__name">
        {match ? (
          <Highlight text={restaurant.name} match={match} />
        ) : (
          restaurant.name
        )}
      </span>
      {restaurant.address && (
        <span className="restaurant-search__address">{restaurant.address}</span>
      )}
    </>
  );
}

// ---------- Add a restaurant ----------

interface FieldErrors {
  name?: string;
  address?: string;
}

function AddRestaurantForm({
  initialName,
  onBack,
  onAdded,
}: {
  initialName: string;
  onBack: () => void;
  onAdded: (restaurant: Restaurant, created: boolean) => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const nameId = useId();
  const addressId = useId();

  // The name is usually pre-filled from the search, so start at the address.
  useEffect(() => {
    (initialName ? addressRef : nameRef).current?.focus();
  }, [initialName]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const found: FieldErrors = {};
    if (!name.trim()) found.name = 'Enter the restaurant’s name.';
    if (!address.trim()) found.address = 'Enter the restaurant’s address.';
    setErrors(found);
    if (found.name) return nameRef.current?.focus();
    if (found.address) return addressRef.current?.focus();

    setSubmitting(true);
    setFailure(null);
    try {
      const { restaurant, created } = await createRestaurant({
        name: name.trim(),
        address: address.trim(),
      });
      onAdded(restaurant, created);
    } catch (error) {
      setFailure(
        failureOf(error) === 'bad-request'
          ? 'Couldn’t save. Please check your input and try again.'
          : 'Something went wrong. Please try again.',
      );
      setSubmitting(false);
    }
  }

  return (
    <form className="form" noValidate onSubmit={handleSubmit}>
      {failure && (
        <p className="message message--error" role="alert">
          {failure}
        </p>
      )}
      <Field id={nameId} label="Name" error={errors.name}>
        <input
          ref={nameRef}
          id={nameId}
          className="field__input"
          type="text"
          autoComplete="off"
          maxLength={NAME_MAX_LENGTH}
          value={name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Field id={addressId} label="Address" error={errors.address}>
        <input
          ref={addressRef}
          id={addressId}
          className="field__input"
          type="text"
          autoComplete="off"
          placeholder="Street and number, postcode Berlin"
          maxLength={ADDRESS_MAX_LENGTH}
          value={address}
          aria-invalid={errors.address ? true : undefined}
          aria-describedby={errors.address ? `${addressId}-error` : undefined}
          onChange={(event) => setAddress(event.target.value)}
        />
      </Field>
      <div className="form__actions">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add restaurant'}
        </button>
        <button type="button" className="button button--quiet" onClick={onBack}>
          Back to search
        </button>
      </div>
    </form>
  );
}

function ExistingRestaurant({
  restaurant,
  onReview,
  onBack,
}: {
  restaurant: Restaurant;
  onReview: () => void;
  onBack: () => void;
}) {
  const reviewRef = useRef<HTMLButtonElement>(null);
  useEffect(() => reviewRef.current?.focus(), []);

  return (
    <div className="form">
      <p role="status">
        This restaurant is already listed: {restaurant.name}
        {restaurant.address && `, ${restaurant.address}`}.
      </p>
      <div className="form__actions">
        <button
          ref={reviewRef}
          type="button"
          className="button"
          onClick={onReview}
        >
          Review this restaurant
        </button>
        <button type="button" className="button button--quiet" onClick={onBack}>
          Back to search
        </button>
      </div>
    </div>
  );
}
