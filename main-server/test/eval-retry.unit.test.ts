/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { harnessError, metAnError, RETRIES, withRetries } from '../eval/retry.ts';
import { type CaseRun } from '../eval/runner.ts';
import { type TurnTrace } from '../eval/trace.ts';
import { caseRun, goodMenus, turn } from './eval-traces.ts';

// A case run that met an error of the harness or the provider is run again after a pause, and the run kept says how
// many attempts it took and what each retry was for; the Assistant's own no-answer is a failed turn, never run again.

const failed = (changes: Partial<TurnTrace>): TurnTrace => ({ ...turn({}), status: 503, failure: 'ERROR', ...changes });

// The provider refused the call: a step that carries the error.
const [step] = turn({}).steps;
const rateLimited = failed({ steps: step === undefined ? [] : [{ ...step, error: 'APICallError: HTTP 429' }] });
// The run's database timed out before the model was called: no step at all.
const noDatabase = failed({ status: 500, steps: [] });
// The Assistant ended on its tools with no words (NoAnswerError): steps with no error.
const noAnswer = failed({});

const run = (turns: TurnTrace[]): CaseRun => caseRun({ turns });
const answered = run([goodMenus]);
const noPause = (): Promise<void> => Promise.resolve();

describe('An error of the harness or the provider', () => {
  it("is a step's error or a turn with no step, and never the Assistant's own no-answer", () => {
    expect(harnessError(rateLimited)).toBe('provider');
    expect(harnessError(noDatabase)).toBe('database');
    expect(harnessError(noAnswer)).toBeNull();
    expect(harnessError(goodMenus)).toBeNull();
    expect(metAnError(run([noAnswer]))).toBeNull();
  });

  it('is run again until it answers, and the run kept says the attempts and what each retry was for', async () => {
    const attempts = [run([rateLimited]), run([noDatabase]), answered];
    const discarded: CaseRun[] = [];
    const kept = await withRetries(() => Promise.resolve(attempts.shift() ?? answered), {
      stop: () => false,
      discard: (each) => {
        discarded.push(each);
      },
      pause: noPause,
    });
    expect(kept).toEqual({ ...answered, attempts: 3, retried: ['provider', 'database'] });
    expect(discarded).toHaveLength(2);
  });

  it('is kept as it is after the last retry, or when the budget stops it', async () => {
    let calls = 0;
    const always = (): Promise<CaseRun> => {
      calls += 1;
      return Promise.resolve(run([rateLimited]));
    };
    const kept = await withRetries(always, { stop: () => false, pause: noPause });
    expect(kept.attempts).toBe(RETRIES + 1);
    expect(calls).toBe(RETRIES + 1);
    expect(await withRetries(() => Promise.resolve(run([rateLimited])), { stop: () => true, pause: noPause })).toEqual(
      run([rateLimited]),
    );
  });

  it("is not the Assistant's no-answer, which is kept at once as a failed run", async () => {
    let calls = 0;
    const kept = await withRetries(
      () => {
        calls += 1;
        return Promise.resolve(run([noAnswer]));
      },
      { stop: () => false, pause: noPause },
    );
    expect(calls).toBe(1);
    expect(kept).toEqual(run([noAnswer]));
  });
});
