/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { setTimeout as sleep } from 'node:timers/promises';
import type { CaseRun } from './runner.ts';
import type { TurnTrace } from './trace.ts';

// A case run that met an error of the harness or the provider, not of the Assistant, is run again after a pause, up
// to RETRIES times. Only two kinds are: a turn failed as ERROR with a step that carries an error, a call to the model
// that the provider refused or never answered (HTTP 429, no response), and a turn failed as ERROR with no step at
// all, the run's database timing out before the model was called. The Assistant's own no-answer (NoAnswerError, a run
// that ends on its tools or with no words, which the server also answers with 503) is a failed turn a User would see,
// and is never run again. The run kept says how many attempts it took and what each retry was for.

export const RETRIES = 2;
export const RETRY_PAUSE_MS = 30_000;

export type RetryKind = 'provider' | 'database';

// What made a turn fail that is not the Assistant's, or null.
export function harnessError(turn: TurnTrace): RetryKind | null {
  if (turn.failure !== 'ERROR') {
    return null;
  }
  if (turn.steps.length === 0) {
    return 'database';
  }
  return turn.steps.some(({ error }) => error !== undefined) ? 'provider' : null;
}

export function metAnError(run: CaseRun): RetryKind | null {
  for (const turn of run.turns) {
    const kind = harnessError(turn);
    if (kind !== null) {
      return kind;
    }
  }
  return null;
}

export interface Retrying {
  // Whether to stop before another attempt, such as when the budget is spent.
  stop: () => boolean;
  // Told of each attempt that is not kept, so that its usage is counted apart.
  discard?: (run: CaseRun) => void;
  pause?: (ms: number) => Promise<unknown>;
}

export async function withRetries(
  once: () => Promise<CaseRun>,
  { stop, discard = (): void => {}, pause = sleep }: Retrying,
): Promise<CaseRun> {
  let run = await once();
  const retried: RetryKind[] = [];
  for (let kind = metAnError(run); kind !== null && retried.length < RETRIES && !stop(); kind = metAnError(run)) {
    discard(run);
    retried.push(kind);
    // oxlint-disable-next-line no-await-in-loop -- each attempt waits for the one before it
    await pause(RETRY_PAUSE_MS);
    // oxlint-disable-next-line no-await-in-loop -- each attempt waits for the one before it
    run = await once();
  }
  return retried.length === 0 ? run : { ...run, attempts: retried.length + 1, retried };
}
