/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent } from 'react';

// The Tour's step that comes back to the map (P09) tells the main screen, which leaves an answer it still frames and
// shows the campus, so that the plain map shows with the Party's member on it.

const listeners = new Set<() => void>();

export function tellTourToMap(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function useTourToMap(listener: () => void): void {
  const told = useEffectEvent(listener);
  useEffect(() => {
    const each = (): void => {
      told();
    };
    listeners.add(each);
    return (): void => {
      listeners.delete(each);
    };
  }, []);
}
