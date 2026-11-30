/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useState } from 'react';
import { now } from '@/clock';
import { CHECK_EVERY_MS, inService } from './adapter';

// Whether the shuttle is in service by the phone's clock, checked every `CHECK_EVERY_MS` whether its layer is on or
// off. It asks nothing of the main server.
export function useShuttleInService(): boolean {
  const [running, setRunning] = useState(() => inService(now()));
  useEffect(() => {
    const timer = setInterval(() => {
      setRunning(inService(now()));
    }, CHECK_EVERY_MS);
    return (): void => {
      clearInterval(timer);
    };
  }, []);
  return running;
}
