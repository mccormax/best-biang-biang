import type { ReactNode } from 'react';

/**
 * A labelled form field with its error message underneath (UI.md §4). The
 * control inside should set `aria-describedby` to `${id}-error` when there is
 * an error, so screen readers read the message with the field.
 */
export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      {children}
      {hint}
      {error && (
        <p id={`${id}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
