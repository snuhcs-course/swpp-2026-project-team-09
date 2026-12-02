/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { rangeWithEnd } from './time-range';

// A stored end sent back as it is, or none, cut at 23:55 of the start's day when an older step ran past midnight,
// which the main server refuses (PR 841's review). No end is made up.
export function storedEnd(startsAt: string | null, endsAt: string | null): string | null {
  return startsAt === null || endsAt === null ? null : rangeWithEnd(startsAt, endsAt).endsAt;
}
