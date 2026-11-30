/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useNow } from '@/hooks/use-now';
import { CHECK_EVERY_MS, inService } from './adapter';

// Whether the shuttle is in service by the app's clock, looked at every `CHECK_EVERY_MS` whether its layer is on or
// off. It asks nothing of the main server, and where the clock stands still, as in the mock build, it starts no timer.
export function useShuttleInService(): boolean {
  return inService(new Date(useNow(CHECK_EVERY_MS)));
}
