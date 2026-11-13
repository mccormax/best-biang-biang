// Display rules from UI.md §5.

/** Scores always show one decimal place: 8 → "8.0". */
export function formatScore(score: number): string {
  return score.toFixed(1);
}

/** "1 review", "14 reviews". */
export function formatReviewCount(count: number): string {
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
