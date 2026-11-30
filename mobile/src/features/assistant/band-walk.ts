/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The walk inside a time card's span, which is the time the User keeps free (P01 ticket 57): from leaving to the stay,
// which may wait on past the walk, for a Friend or an opening.

interface Span {
  startAt: string;
}

interface Walked extends Span {
  arriveAt?: string;
  walkMinutes?: number;
}

const MINUTE_MS = 60_000;

// The User's walk inside the span: the main server's, else the gap from leaving to arriving; none from an older main
// server.
export function walkMsOf(band: Walked): number {
  if (band.walkMinutes !== undefined) {
    return band.walkMinutes * MINUTE_MS;
  }
  return band.arriveAt === undefined ? 0 : Math.max(Date.parse(band.arriveAt) - Date.parse(band.startAt), 0);
}

// When the stay starts for a span: a walk after its start, and not before the main server's arrival, which a wait for a
// Friend or an opening may hold later than the walk.
export function stayStartMsOf(band: Walked, span: Span): number {
  const walked = Date.parse(span.startAt) + walkMsOf(band);
  return band.arriveAt === undefined ? walked : Math.max(walked, Date.parse(band.arriveAt));
}
