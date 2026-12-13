/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject, type ProvidedContext } from 'vitest';
import { type WorldName, WORLD_CLOCKS } from '../eval/cases.ts';
import { suiteCases } from '../eval/i5/suite.ts';
import { seedP4World } from '../eval/p4/world.ts';
import { seedP6World } from '../eval/p6/world.ts';
import { seedWorld, type World } from '../eval/world.ts';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { type SeededDatabase, seededDatabase } from './containers.js';
import { unseeded } from './eval-refs.ts';
import { ScriptedModel } from './scripted-model.js';
import { startApp } from './start-app.js';
import { refuseKakao } from './walking-route.js';

// The Iteration 5 suite and its holdout (eval/i5/README.md), without a model: every seed name a case gives, and the
// event of every card a case is asked from, is in the world the case runs in, as that kind of thing.

const WORLDS = [
  { name: 'small', seed: seedWorld },
  { name: 'p4-answer', seed: seedP4World },
  { name: 'p6-answer', seed: seedP6World },
] as const satisfies readonly { name: WorldName; seed: typeof seedWorld }[];

describe.each(WORLDS)('The suite in the $name world', ({ name, seed }) => {
  const cases = [...suiteCases('i5', name), ...suiteCases('i5-holdout', name)];
  const model = new ScriptedModel();
  let database: SeededDatabase<ProvidedContext['settings']>;
  let app: INestApplication<Server>;
  let world: World;

  beforeAll(async () => {
    database = await seededDatabase(inject('settings'));
    app = await startApp(database.settings, [], refuseKakao, model.model);
    vi.spyOn(app.get<Clock>(CLOCK), 'now').mockImplementation(() => new Date(WORLD_CLOCKS[name]));
    world = await seed(app, database.url);
  });

  afterAll(async () => {
    await app.close();
    await database.drop();
  });

  it('holds every seed name a case gives, as the kind of thing the case takes it for', () => {
    expect(cases.length).toBeGreaterThan(0);
    expect(unseeded(cases, world)).toEqual([]);
  });

  it('holds the event of every event card a case is asked from', () => {
    const missing = cases.flatMap(({ id, context }) =>
      context?.card?.kind === 'event' && world.seeds[context.card.seed]?.kind !== 'globalEvent'
        ? [`${id}: ${context.card.seed}`]
        : [],
    );
    expect(missing).toEqual([]);
  });
});
