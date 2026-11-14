// Display rules from UI.md §5.

/** "1 review", "14 reviews"; "No reviews yet" for none (UI.md §6). */
export function formatReviewCount(count: number): string {
  if (count === 0) return 'No reviews yet';
  return `${count} ${count === 1 ? 'review' : 'reviews'}`;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** The local date of a timestamp, e.g. "12 Nov 2026". */
export function formatDate(timestamp: string): string {
  return dateFormat.format(new Date(timestamp));
}

/** A positive integer id from a URL segment, or null if it isn't one. */
export function parseId(value: string | undefined): number | null {
  return value !== undefined && /^[1-9]\d{0,15}$/.test(value)
    ? Number(value)
    : null;
}
