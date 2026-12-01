/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useRef } from 'react';
import { ApiError } from '@/api/errors';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { QuestMaking } from '@/api/party-types';
import type { OwnParty } from '@/features/events/own-party';

// When an attend went out and when its answer was lost, in the phone's milliseconds.
export interface LostAttend {
  from: number;
  to: number;
}

// How far the main server's clock may stand from the phone's.
const CLOCK_SLACK_MS = 30_000;

// Whether a refused send may have made the Quest all the same: nothing answered, or the main server failed. A 4xx
// answer refused it.
export function answerLost(error: unknown): boolean {
  return !(error instanceof ApiError) || error.status === 0 || error.status >= 500;
}

// Whether the User's own 파티 for the event is the one a lost attend made: held alone, as attending makes it, and made
// while that attend was on its way. A 파티 a Friend joined since, or one made before or after, is the User's own.
export function madeByLostAttend(own: OwnParty, lost: LostAttend | undefined): boolean {
  if (lost === undefined || own.kind !== 'alone' || own.quest.createdAt === null) {
    return false;
  }
  const made = Date.parse(own.quest.createdAt);
  return made >= lost.from - CLOCK_SLACK_MS && made <= lost.to + CLOCK_SLACK_MS;
}

// What a press whose answer may be lost leaves for the next press of the same form or Proposal card, so that the second
// press finishes the 파티 the main server may already have made (P06 ticket 161).
export interface Retry {
  // The key of the 파티 sent before while it is the same, which the main server answers again with the 파티 it made;
  // a new one for a changed 파티, which the main server would refuse under the old key.
  keyFor: (making: QuestMaking) => string;
  // The attends of each event whose answer was lost.
  lost: Map<string, LostAttend>;
  // Sending went through: nothing is left to finish.
  done: () => void;
}

export function useRetry(): Retry {
  const sent = useRef<{ key: string; body: string } | null>(null);
  const lost = useRef(new Map<string, LostAttend>());
  return {
    keyFor: (making) => {
      const body = JSON.stringify(making);
      if (sent.current?.body !== body) {
        sent.current = { key: newIdempotencyKey(), body };
      }
      return sent.current.key;
    },
    lost: lost.current,
    done: () => {
      sent.current = null;
      lost.current.clear();
    },
  };
}
