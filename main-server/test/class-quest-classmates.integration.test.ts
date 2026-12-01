/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { befriend, signInUser, TestUser } from './friends.js';
import { connectToDatabase, getQuests, questFor, storeEvent } from './quests.js';
import { startApp } from './start-app.js';
import { aClass, addClass, aTime, twoPlaceIds } from './timetable.js';

let app: INestApplication<Server>;
let prisma: PrismaClient;
let placeId: string;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
  [placeId] = await twoPlaceIds(app, (await signInUser(app)).accessToken);
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

// 09:00 in Asia/Seoul on Tuesday 2026-10-06.
const TUESDAY_MORNING = '2026-10-06T00:00:00.000Z';

const listedSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    classQuest: z.boolean(),
    classmates: z.array(z.object({ id: z.string(), name: z.string(), department: z.string() })),
  }),
);

async function questsOf(user: TestUser): Promise<z.infer<typeof listedSchema>> {
  vi.spyOn(app.get<Clock>(CLOCK), 'now').mockReturnValue(new Date(TUESDAY_MORNING));
  const response = await getQuests(app, user);
  expect(response.status).toBe(200);
  return listedSchema.parse(response.body);
}

async function friendWith(user: TestUser, name: string, time: object): Promise<TestUser> {
  const friend = await signInUser(app, { name, department: '경영학과' });
  await befriend(app, user, friend);
  await addClass(app, friend.accessToken, aClass(placeId, { courseName: '다른 이름', times: [time] }));
  return friend;
}

describe("A Class Quest's classmates", () => {
  it('are the Friends with a time at the same Place, room and times today, each once, by name', async () => {
    const user = await signInUser(app);
    const added = await addClass(app, user.accessToken, aClass(placeId));
    const same = aTime(placeId);
    const later = await friendWith(user, '홍길동', same);
    const first = await friendWith(user, '김철수', same);
    await addClass(app, first.accessToken, aClass(placeId, { courseName: '또 다른 이름', times: [same] }));
    await friendWith(user, '이영희', aTime(placeId, { room: '102호' }));
    await friendWith(user, '박민수', aTime(placeId, { startTime: '11:00', endTime: '12:15' }));
    const stranger = await signInUser(app, { name: '최지우', department: '경영학과' });
    await addClass(app, stranger.accessToken, aClass(placeId));

    const classQuest = (await questsOf(user)).find(({ id }) => id === added.id);

    expect(classQuest?.classmates).toEqual([
      { id: first.id, name: '김철수', department: '경영학과' },
      { id: later.id, name: '홍길동', department: '경영학과' },
    ]);
  });

  it('are none for a time without a room, even with a Friend equally without one', async () => {
    const user = await signInUser(app);
    const noRoom = aTime(placeId, { room: null });
    await addClass(app, user.accessToken, aClass(placeId, { times: [noRoom] }));
    await friendWith(user, '김철수', noRoom);

    const found = (await questsOf(user)).find(({ classQuest }) => classQuest);

    expect(found?.classmates).toEqual([]);
  });

  it('are none on a stored Quest', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma, { endsAt: null })).id);
    await addClass(app, user.accessToken, aClass(placeId));
    await friendWith(user, '김철수', aTime(placeId));

    const quests = await questsOf(user);

    expect(quests.find(({ id }) => id === questId)).toMatchObject({ classQuest: false, classmates: [] });
    expect(quests.find(({ classQuest }) => classQuest)?.classmates).toHaveLength(1);
  });
});
