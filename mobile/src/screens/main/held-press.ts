/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';

// A press that came before what it needs: held, and done once that is there. A building's card holds its "길찾기"
// until the main server's answer gives the way, and so does a class's, a Quest's and a 파티's card. A held press is
// dropped when its screen is left, as the way that is drawn is.
export function useHeldPress(ready: boolean, run: () => void): { press: () => void } {
  const [held, setHeld] = useState(false);
  const done = useEffectEvent(run);
  useEffect(() => {
    if (held && ready) {
      setHeld(false);
      done();
    }
  }, [held, ready]);
  useFocusEffect(
    useCallback(
      () => (): void => {
        setHeld(false);
      },
      [],
    ),
  );
  const press = (): void => {
    if (ready) {
      run();
    } else {
      setHeld(true);
    }
  };
  return { press };
}
