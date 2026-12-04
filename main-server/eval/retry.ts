/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { setTimeout as sleep } from 'node:timers/promises';
import { type CaseRun } from './runner.ts';

// A case run that met an error of the harness or the provider, not of the Assistant: a turn that failed as ERROR,
// which the endpoint answers with HTTP 503 when the provider refused the call (HTTP 429, no answer) and HTTP 500
// when the run's database timed out. Such a run is run again after a pause, up to RETRIES times, and the run kept
// says how many attempts it took, so that a scorecard can say how many runs were run again; a run that still errs
// is kept as it is and fails, its failure ERROR.

export const RETRIES = 2;
export const RETRY_PAUSE_MS = 30_000;

export function metAnError(run: CaseRun): boolean {
  return run.turns.some(({ failure }) => failure === 'ERROR');
}

export async function withRetries(
  once: () => Promise<CaseRun>,
  stop: () => boolean,
  pause: (ms: number) => Promise<unknown> = sleep,
): Promise<CaseRun> {
  let run = await once();
  let attempts = 1;
  while (metAnError(run) && attempts <= RETRIES && !stop()) {
    // oxlint-disable-next-line no-await-in-loop -- each attempt waits for the one before it
    await pause(RETRY_PAUSE_MS);
    // oxlint-disable-next-line no-await-in-loop -- each attempt waits for the one before it
    run = await once();
    attempts += 1;
  }
  return attempts === 1 ? run : { ...run, attempts };
}
