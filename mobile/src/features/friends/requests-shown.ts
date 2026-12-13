/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Up to this many received requests, the friend panel lists them all; past it, two and "N개 더 보기".
const ALL_UP_TO = 3;
const ROWS_PAST = 2;

export function requestsShown<Request>(received: readonly Request[]): { rows: Request[]; more: number } {
  if (received.length <= ALL_UP_TO) {
    return { rows: [...received], more: 0 };
  }
  return { rows: received.slice(0, ROWS_PAST), more: received.length - ROWS_PAST };
}
