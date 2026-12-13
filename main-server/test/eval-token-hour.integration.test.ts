/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { inject, type ProvidedContext } from 'vitest';
import { loadCases } from '../eval/cases.ts';
import { FALLBACK_PRICES } from '../eval/cost.ts';
import { type RunOptions } from '../eval/options.ts';
import { type EvalApp, runCase, startEvalApp } from '../eval/runner.ts';
import { seedWorld, type World } from '../eval/world.ts';
import { type SeededDatabase, seededDatabase } from './containers.js';
import { ScriptedModel } from './scripted-model.js';

// A world's Users sign in once, and an access token lasts an hour. The run of 2026-12-13 took 78 minutes, and its last
// 18 case runs were answered 401.

const model = new ScriptedModel();

const OPTIONS: RunOptions = {
  model: 'test/model',
  temperature: null,
  topP: null,
  maxSteps: 3,
  timeoutMs: 30_000,
  maxOutputTokens: 321,
  repeat: null,
  categories: [],
  caseIds: [],
  budgetUsd: 5,
  world: 'small',
  prices: FALLBACK_PRICES,
  commit: 'abc1234',
};

let evalApp: EvalApp;
let world: World;
let database: SeededDatabase<ProvidedContext['settings']>;

beforeAll(async () => {
  database = await seededDatabase(inject('settings'));
  evalApp = await startEvalApp(database.settings, model.model, OPTIONS);
  world = await seedWorld(evalApp.app, database.url);
});

afterEach(() => {
  vi.useRealTimers();
});

afterAll(async () => {
  await evalApp.app.close();
  await database.drop();
});

describe('A run longer than an hour', () => {
  it('is still answered with the tokens its world was seeded with', async () => {
    const sample = loadCases().find(({ id }) => id === 'menus-today-lunch');
    if (sample === undefined) {
      throw new Error('The sample case is missing');
    }
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 2 * 60 * 60 * 1000);
    model.script({ text: '네' });

    const run = await runCase(evalApp, world, sample, 1, OPTIONS);

    expect(run.turns[0]?.status).toBe(200);
  });
});
