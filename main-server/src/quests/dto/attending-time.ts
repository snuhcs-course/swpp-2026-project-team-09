/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GlobalEvent } from '../../generated/prisma/client.js';
import { type StoredSubQuest, type SubQuestDto } from './quest.dto.js';

// A Global Event's own time, beside the attending Sub Quest's where the two differ.
export interface EventTimeDto {
  startsAt: string;
  endsAt: string | null;
}

// The time of the attending Sub Quest: its own where the 파티 set one (P06 ticket 214), with the event's beside it,
// else the Global Event's as it is now.
export function attendingTimeOf(
  subQuest: StoredSubQuest,
  globalEvent: GlobalEvent,
): Pick<SubQuestDto, 'startsAt' | 'endsAt' | 'eventTime'> {
  const startsAt = globalEvent.startsAt?.toISOString() ?? null;
  const endsAt = globalEvent.endsAt?.toISOString() ?? null;
  if (subQuest.startsAt === null || startsAt === null) {
    return { startsAt, endsAt };
  }
  return {
    startsAt: subQuest.startsAt.toISOString(),
    endsAt: subQuest.endsAt?.toISOString() ?? null,
    eventTime: { startsAt, endsAt },
  };
}
