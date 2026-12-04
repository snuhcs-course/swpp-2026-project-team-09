/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { metAnError, RETRIES, withRetries } from '../eval/retry.ts';
import { type CaseRun } from '../eval/runner.ts';
import { caseRun, goodMenus, turn } from './eval-traces.ts';

// A case run that met an error of the harness or the provider (a turn failed as ERROR: HTTP 429 from the provider, a
// database timeout) is run again after a pause, and the run kept says how many attempts it took.

const erring: CaseRun = caseRun({ turns: [{ ...turn({}), status: 503, failure: 'ERROR' }] });
const answered: CaseRun = caseRun({ turns: [goodMenus] });

const noPause = (): Promise<void> => Promise.resolve();

describe('A case run that met an error', () => {
  it('is told from one that failed on its answer', () => {
    expect(metAnError(erring)).toBe(true);
    expect(metAnError(answered)).toBe(false);
  });

  it('is run again until it answers, and says how many attempts it took', async () => {
    const attempts = [erring, answered];
    const run = await withRetries(
      () => Promise.resolve(attempts.shift() ?? answered),
      () => false,
      noPause,
    );
    expect(run).toEqual({ ...answered, attempts: 2 });
  });

  it('is kept as it is after the last retry, or when the budget stops it', async () => {
    let calls = 0;
    const always = (): Promise<CaseRun> => {
      calls += 1;
      return Promise.resolve(erring);
    };
    expect(await withRetries(always, () => false, noPause)).toEqual({ ...erring, attempts: RETRIES + 1 });
    expect(calls).toBe(RETRIES + 1);
    expect(
      await withRetries(
        () => Promise.resolve(erring),
        () => true,
        noPause,
      ),
    ).toEqual(erring);
  });

  it('is run once when it met no error', async () => {
    expect(
      await withRetries(
        () => Promise.resolve(answered),
        () => false,
        noPause,
      ),
    ).toEqual(answered);
  });
});
