/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuest } from '@/api/types';

// The main server's default length of a step with a start and no end given, and the end its backfill gives old ones.
const DEFAULT_STEP_MS = 60 * 60_000;

// When a step ends (A04 ticket 24): its end, or an hour after its start for an old one with none, so that it ends
// everywhere as it will once the backfill is out. Null with no start and no end.
export function stepEnd({ startsAt, endsAt }: Pick<SubQuest, 'startsAt' | 'endsAt'>): number | null {
  if (endsAt !== null) {
    return Date.parse(endsAt);
  }
  return startsAt === null ? null : Date.parse(startsAt) + DEFAULT_STEP_MS;
}
