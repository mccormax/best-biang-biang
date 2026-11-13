import type { MatchRange } from '../utils/findMatch';

/** Text with the matched range marked, for search results. */
export function Highlight({
  text,
  match,
}: {
  text: string;
  match: MatchRange;
}) {
  if (match.start === match.end) return text;
  return (
    <>
      {text.slice(0, match.start)}
      <mark>{text.slice(match.start, match.end)}</mark>
      {text.slice(match.end)}
    </>
  );
}
