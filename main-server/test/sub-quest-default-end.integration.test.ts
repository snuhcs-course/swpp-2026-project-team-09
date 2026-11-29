/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { signInUser, TestUser } from './friends.js';
import { addSubQuest, connectToDatabase, editSubQuest, ownQuest, questFor, storeEvent, subQuestIn } from './quests.js';
import { startApp } from './start-app.js';

// A Sub Quest with a start always has an end, after it and on its day in Korea (P06 ticket 86), through POST /quests/own
// and POST and PUT /quests/:questId/sub-quests.

let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

// 04:00 to 05:00 of 2026-10-14 in Korea.
const cafe = { title: '카페', startsAt: '2026-10-13T19:00:00.000Z', endsAt: '2026-10-13T20:00:00.000Z' };

async function attendingUser(): Promise<{ user: TestUser; questId: string }> {
  const user = await signInUser(app);
  const event = await storeEvent(prisma);
  return { user, ...(await questFor(app, user, event.id)) };
}

// The app before P06 ticket 86 sends a start alone: the step ends an hour later, stopped at 23:55 of its day in Korea.
describe('A step written with a start alone', () => {
  const start = '2026-10-13T10:00:00.000Z';
  const hourLater = '2026-10-13T11:00:00.000Z';

  it('is added ending an hour later', async () => {
    const { user, questId } = await attendingUser();

    const response = await addSubQuest(app, user, questId, { title: '스터디', startsAt: start });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ startsAt: start, endsAt: hourLater });
  });

  it('is edited ending an hour after its new start, in place of the end it had', async () => {
    const { user, questId } = await attendingUser();
    const subQuestId = await subQuestIn(app, user, questId, cafe);

    const response = await editSubQuest(app, user, { questId, subQuestId }, { title: '카페', startsAt: start });

    expect(response.body).toMatchObject({ startsAt: start, endsAt: hourLater });
  });

  it('stops at 23:55 in Korea', async () => {
    const { user, questId } = await attendingUser();

    const response = await addSubQuest(app, user, questId, { title: '야식', startsAt: '2026-10-13T14:30:00.000Z' });

    expect(response.body).toMatchObject({ endsAt: '2026-10-13T14:55:00.000Z' });
  });

  it('makes a Quest of the User’s own whose step ends an hour later', async () => {
    const user = await signInUser(app);

    const questId = await ownQuest(app, user, { subQuest: { title: '저녁', startsAt: start } });

    expect(await prisma.subQuest.findMany({ where: { questId }, select: { endsAt: true } })).toEqual([
      { endsAt: new Date(hourLater) },
    ]);
  });
});

describe('A step whose end breaks the rule', () => {
  it.each([
    // 00:30 of the day after the start's in Korea.
    ['an end on a later day', { ...cafe, endsAt: '2026-10-14T15:30:00.000Z' }],
    ['an end and no start', { title: '카페', endsAt: cafe.endsAt }],
  ])('is refused with %s', async (_problem, content) => {
    const { user, questId } = await attendingUser();

    const response = await addSubQuest(app, user, questId, content);

    expect(response.status).toBe(400);
    expect(z.object({ message: z.array(z.string()) }).parse(response.body).message[0]).toMatch(/^endsAt: /u);
  });
});
