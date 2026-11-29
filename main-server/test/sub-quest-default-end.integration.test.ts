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

  it('is edited from a step with no time ending an hour after its start', async () => {
    const { user, questId } = await attendingUser();
    const subQuestId = await subQuestIn(app, user, questId, { title: '카페' });

    const response = await editSubQuest(app, user, { questId, subQuestId }, { title: '카페', startsAt: start });

    expect(response.body).toMatchObject({ startsAt: start, endsAt: hourLater });
  });

  // #841's 모이기 at an event's own time, which may have begun earlier, sends a null end on purpose (PR 838 review).
  it('keeps no end when null was sent with the start', async () => {
    const { user, questId } = await attendingUser();

    const response = await addSubQuest(app, user, questId, { title: '모이기', startsAt: start, endsAt: null });

    expect(response.body).toMatchObject({ startsAt: start, endsAt: null });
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

// The released app's 일정 수정 sends a start alone whatever was changed (PR 838 review): a longer end, such as a group
// room's, is kept, and a moved start keeps the step's length.
describe('A step edited with a start alone', () => {
  const start = '2026-10-13T10:00:00.000Z';

  it('is edited keeping the end it had when the start stays, and its length when the start moves', async () => {
    const { user, questId } = await attendingUser();
    const room = { title: '스터디', startsAt: start, endsAt: '2026-10-13T14:00:00.000Z' };
    const subQuestId = await subQuestIn(app, user, questId, room);

    const typo = await editSubQuest(app, user, { questId, subQuestId }, { title: '스터디 모임', startsAt: start });
    const moved = await editSubQuest(
      app,
      user,
      { questId, subQuestId },
      { title: '스터디 모임', startsAt: '2026-10-13T11:00:00.000Z' },
    );

    expect(typo.body).toMatchObject({ startsAt: start, endsAt: room.endsAt });
    expect(moved.body).toMatchObject({ endsAt: '2026-10-13T15:00:00.000Z' });
  });
});

describe('A step whose end breaks the rule', () => {
  it.each([
    // 00:30 of the day after the start's in Korea.
    ['an end on a later day', { ...cafe, endsAt: '2026-10-14T15:30:00.000Z' }],
    ['an end and no start', { title: '카페', endsAt: cafe.endsAt }],
    // Was a 500: the day's check read a time that is none (PR 838 review).
    ['a start that is no time', { ...cafe, startsAt: 'x' }],
  ])('is refused with %s', async (_problem, content) => {
    const { user, questId } = await attendingUser();

    const response = await addSubQuest(app, user, questId, content);

    expect(response.status).toBe(400);
    expect(z.object({ message: z.array(z.string()) }).parse(response.body).message[0]).toMatch(/^(endsAt|startsAt): /u);
  });
});
