/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { signInUser } from './friends.js';
import { connectToDatabase, getQuests, makeQuest, place132 } from './quests.js';
import { refused, SignalWatcher } from './signals.js';
import { startApp } from './start-app.js';

// A Quest of one's own made with its steps (P06 ticket 82): 파티 만들기's 일정 sends every step it lists, made in one
// transaction in the order given. The single `subQuest` the released app sends is still taken.

let app: INestApplication<Server>;
let prisma: PrismaClient;
let watcher: SignalWatcher;

beforeAll(async () => {
  [app, watcher] = await Promise.all([startApp(inject('settings')), SignalWatcher.start()]);
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
  await watcher.stop();
  await app.close();
});

const MEET = {
  title: '모이기',
  startsAt: '2030-10-13T09:00:00.000Z',
  endsAt: null,
  place: { label: '자하연 앞', ...place132 },
};
// A step with only its words: neither a time nor a place.
const WALK = { title: '산책' };
const DINNER = { title: '저녁', startsAt: '2030-10-13T10:00:00.000Z', endsAt: null, place: null };

function stepsOf(body: unknown): unknown[] {
  return z
    .object({ subQuests: z.array(z.object({ title: z.string(), startsAt: z.string().nullable() })) })
    .parse(body)
    .subQuests.map(({ title, startsAt }) => ({ title, startsAt }));
}

describe('Making a Quest of one’s own with its steps', () => {
  it('makes every step, in the order given, a step with its words alone among them', async () => {
    const user = await signInUser(app);

    const response = await makeQuest(app, user, { title: '저녁 모임', subQuests: [MEET, WALK, DINNER] });

    expect(response.status).toBe(201);
    expect(stepsOf(response.body)).toEqual([
      { title: '모이기', startsAt: MEET.startsAt },
      { title: '산책', startsAt: null },
      { title: '저녁', startsAt: DINNER.startsAt },
    ]);
    const listed = z.array(z.unknown()).parse((await getQuests(app, user)).body);
    expect(stepsOf(listed[0])).toEqual(stepsOf(response.body));
  });

  it('still takes the single step the released app sends', async () => {
    const user = await signInUser(app);

    const response = await makeQuest(app, user, { title: '산책', subQuest: WALK });

    expect(response.status).toBe(201);
    expect(stepsOf(response.body)).toEqual([{ title: '산책', startsAt: null }]);
  });

  it('makes nothing when one step is refused', async () => {
    const user = await signInUser(app);

    const response = await makeQuest(app, user, {
      title: '저녁 모임',
      subQuests: [MEET, { title: '산책', place: { placeId: randomUUID() } }],
    });

    expect(response.body).toMatchObject(refused(404, 'PLACE_NOT_FOUND'));
    expect((await getQuests(app, user)).body).toEqual([]);
  });

  it.each([
    ['no step', { title: '산책' }],
    ['an empty list', { title: '산책', subQuests: [] }],
    ['both forms at once', { title: '산책', subQuest: WALK, subQuests: [WALK] }],
  ])('is refused with %s', async (_case, body) => {
    const user = await signInUser(app);

    const response = await makeQuest(app, user, body);

    expect(response.status).toBe(400);
  });
});
