/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useRef } from 'react';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { QuestMaking } from '@/api/party-types';

// What a press whose answer may be lost leaves for the next press of the same form or Proposal card, so that the second
// press finishes the 파티 the main server may already have made (P06 ticket 161).
export interface Retry {
  // The key of the 파티 sent before while it is the same, which the main server answers again with the 파티 it made;
  // a new one for a changed 파티, which the main server would refuse under the old key.
  keyFor: (making: QuestMaking) => string;
  // The events this form already attended, whose Quest may be that 파티 and not one held from before.
  attended: Set<string>;
  // Sending went through: nothing is left to finish.
  done: () => void;
}

export function useRetry(): Retry {
  const sent = useRef<{ key: string; body: string } | null>(null);
  const attended = useRef(new Set<string>());
  return {
    keyFor: (making) => {
      const body = JSON.stringify(making);
      if (sent.current?.body !== body) {
        sent.current = { key: newIdempotencyKey(), body };
      }
      return sent.current.key;
    },
    attended: attended.current,
    done: () => {
      sent.current = null;
      attended.current.clear();
    },
  };
}
