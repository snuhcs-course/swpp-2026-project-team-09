/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { inject } from 'vitest';
import { modelThrough } from '../src/assistant/model-port.js';
import { repetitionsOf, selectCases, sentTurnsOf, type WorldName } from './cases.ts';
import { dotEnv, EVAL_KEYS, runOptionsFromEnv } from './options.ts';
import { expectSchema } from './expect.ts';
import { type Names, namesOf } from './normalise.ts';
import { casesToRun } from './p4/holdout.ts';
import { seedWalkingTable } from './p4/travel-fixture.ts';
import { seedP4World } from './p4/world.ts';
import { seedLargeWorld } from './p5/large-world/world.ts';
import { seedP5World } from './p5/world.ts';
import { RawResponses } from './raw-responses.ts';
import { seedP6World } from './p6/world.ts';
import { RETRIES, RETRY_PAUSE_MS, withRetries } from './retry.ts';
import { type CaseRun, type EvalApp, runCase, RunLog, startEvalApp } from './runner.ts';
import { scoreTurn } from './score.ts';
import { saveScorecard } from './scorecard.ts';
import { seedWorld, type World } from './world.ts';

// The benchmark run against the real model, which `pnpm eval` starts with its options (eval/cli.ts). Each case run
// is one test, which passes once its turns are recorded: the scorer (eval/score.ts) judges them, and stops a live
// case at its first failed turn. The run is saved when it ends, stopped by the budget or not, with its scorecard
// beside it.

const SEEDERS: Record<WorldName, typeof seedWorld> = {
  small: seedWorld,
  p4: seedP4World,
  p5: seedP5World,
  'large-world-v1': seedLargeWorld,
  p6: seedP6World,
  'p4-answer': seedP4World,
  'p6-answer': seedP6World,
};

const options = runOptionsFromEnv();
const cases = selectCases(casesToRun(options), options.categories, options.caseIds);
const log = new RunLog(options);
// The app and its world, once started, and the world's ids by seed name for the scorer.
const started: { evalApp?: EvalApp; world?: World; names?: Names } = {};

beforeAll(async () => {
  // The team's key for the run's provider, from main-server/.env. Never printed.
  const provider = options.provider ?? 'openrouter';
  const keyName = EVAL_KEYS[provider];
  const key = dotEnv()[keyName] ?? '';
  if (key === '') {
    throw new Error(`Set ${keyName} in main-server/.env`);
  }
  const rawResponses = new RawResponses();
  started.evalApp = await startEvalApp(
    // The server's test key is offered as `default`, and every key's model is this one: the run never reads llm.key.
    inject('settings'),
    modelThrough(provider, key, options.model, options.cache ?? 'off', rawResponses.fetch),
    options,
    rawResponses,
  );
  started.world = await SEEDERS[options.world](started.evalApp.app, inject('settings').DATABASE_URL);
  if (options.world === 'p4' || options.world === 'p4-answer') {
    started.evalApp.travel.bind(started.world.seeds);
  }
  // The worlds of an app that draws answers walk the pairs the frozen fixture lacks, as the product's table gives them.
  if (options.world === 'p4-answer' || options.world === 'p6-answer') {
    started.evalApp.travel.walkWhereMissing(seedWalkingTable());
  }
  started.names = namesOf(started.world.seeds);
  log.keepSeeds(started.world.seeds);
});

afterAll(async () => {
  if (log.cases.length > 0) {
    const file = log.save();
    console.log(`The run is saved in ${fileURLToPath(file)}, at an estimated USD ${log.costUsd().toFixed(4)}`);
    console.log(`Its scorecard is ${fileURLToPath(saveScorecard(file))}`);
  }
  await started.evalApp?.app.close();
});

// Each run of each case, the repeated set's several times.
const runs = cases.flatMap((evalCase) => {
  const repetitions = repetitionsOf(evalCase, options.repeat);
  return Array.from({ length: repetitions }, (_, index) => ({
    evalCase,
    repetition: index + 1,
    name: repetitions === 1 ? evalCase.id : `${evalCase.id} (${index + 1}/${repetitions})`,
  }));
});

for (const { evalCase, repetition, name } of runs) {
  it(
    name,
    async ({ skip }) => {
      const { evalApp, world, names } = started;
      if (evalApp === undefined || world === undefined || names === undefined) {
        throw new Error('The app did not start');
      }
      if (log.overBudget()) {
        skip(`The budget of USD ${options.budgetUsd} is spent`);
      }
      const once = async (): Promise<CaseRun> => {
        await world.refresh();
        return runCase(evalApp, world, evalCase, repetition, options, {
          // A live turn with no expectation of its own goes on.
          passed: (turn, expect) => expect === null || scoreTurn(turn, expectSchema.parse(expect), names).passed,
          turnEnded: (turn) => {
            log.countTurn(turn);
          },
          stop: () => log.overBudget(),
        });
      };
      log.add(
        await withRetries(once, {
          stop: () => log.overBudget(),
          discard: (run) => {
            log.discard(run);
          },
        }),
      );
    },
    // Each turn may take its whole time, and the database a little more, on every attempt, with the pauses between.
    (sentTurnsOf(evalCase) * (options.timeoutMs + 30_000) + RETRY_PAUSE_MS) * (RETRIES + 1),
  );
}
