/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useCallback, useEffect, useState } from 'react';
import type { PositionPermission } from '@/position';
import { useTourHolds } from '@/features/tour/use-tour';
import { keep, readKept } from '@/storage/kept';
import { useSharingAsk } from '../sharing-ask';
import { useLocationOffer } from './answer/location-offer';

export interface LocationExplaining {
  explaining: boolean;
  // Shows it because the User asked for their position.
  explain: () => void;
  // The User answered it, either way.
  close: () => void;
}

// Whether the User answered the explanation on this phone before. Null until the phone has said.
function useAnswered(): [boolean | null, () => void] {
  const [answered, setAnswered] = useState<boolean | null>(null);
  useEffect(() => {
    let shown = true;
    const tell = (was: boolean): void => {
      if (shown) {
        // An answer given in the meantime holds.
        setAnswered((now) => now ?? was);
      }
    };
    void readKept().then(
      ({ locationExplained }) => {
        tell(locationExplained);
      },
      () => {
        // A phone that cannot be read counts as never answered.
        tell(false);
      },
    );
    return (): void => {
      shown = false;
    };
  }, []);
  const answer = useCallback(() => {
    setAnswered(true);
    // A phone that could not keep it shows the explanation once more at the next start.
    void keep({ locationExplained: true }).catch(() => null);
  }, []);
  return [answered, answer];
}

// The explanation before the location prompt appears by itself once on a phone: the first time the main screen opens
// to a User whom the system never asked. After an answer it comes only when it is asked for. It waits behind the
// first-run ask to turn the Master Switch on and behind the Tour's sheets and steps, so that one thing is on screen at
// a time, and a User who answered that ask, which says the same, is not shown it by itself (P06 ticket 223).
export function useLocationExplanation(permission: PositionPermission): LocationExplaining {
  const [answered, answer] = useAnswered();
  const [asked, setAsked] = useState(false);
  const explain = useCallback(() => {
    setAsked(true);
  }, []);
  useLocationOffer(explain);
  const close = useCallback(() => {
    answer();
    setAsked(false);
  }, [answer]);
  const ask = useSharingAsk();
  const waits = useTourHolds() || ask.holds || ask.answered;
  return { explaining: asked || (permission === 'unasked' && answered === false && !waits), explain, close };
}
