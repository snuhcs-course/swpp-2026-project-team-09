/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { DroppedPlace } from '@/api/plan-part-types';

// The line for a candidate an answer left out, for every kind: the thing named once, by its title, then why. The main
// server's reason for an event already begins with the title (event-answer.ts droppedOf); a 파티's does not.
export function droppedLine({ title, reason }: Pick<DroppedPlace, 'title' | 'reason'>): string {
  if (title === undefined || reason === title || reason.startsWith(`${title} · `)) {
    return reason;
  }
  return `${title} · ${reason}`;
}
