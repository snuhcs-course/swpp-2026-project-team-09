/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { signInUser, type TestUser } from './friends.js';
import {
  connectToDatabase,
  editSubQuest,
  getQuest,
  getQuests,
  getRecruitingQuests,
  markDone,
  ownQuest,
  questFor,
  storeEvent,
} from './quests.js';
import { startApp } from './start-app.js';

let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

function setClock(at: Date): void {
  vi.spyOn(app.get<Clock>(CLOCK), 'now').mockReturnValue(at);
}

// A day in Korea well ahead, so that no stored time of another test falls on it: its one step is 10:00–12:00.
const STEP = { title: '스터디', startsAt: '2031-03-10T10:00:00+09:00', endsAt: '2031-03-10T12:00:00+09:00' };
const BEFORE = new Date('2031-03-10T09:00:00+09:00');
const LATER_TODAY = new Date('2031-03-10T23:59:00+09:00');
const NEXT_DAY = new Date('2031-03-11T00:00:00+09:00');

async function endedStepQuest(user: TestUser, body: object = {}): Promise<{ questId: string; subQuestId: string }> {
  setClock(BEFORE);
  const questId = await ownQuest(app, user, { subQuest: STEP, ...body });
  const { subQuests } = z
    .object({ subQuests: z.array(z.object({ id: z.string() })) })
    .parse((await getQuest(app, user, questId)).body);
  return { questId, subQuestId: subQuests[0]?.id ?? '' };
}

const listedIds = async (user: TestUser): Promise<string[]> =>
  z
    .array(z.object({ id: z.string() }))
    .parse((await getQuests(app, user)).body)
    .map(({ id }) => id);

describe('A Quest that ended today in Korea', () => {
  it('is in GET /quests with its steps ended until the day in Korea changes', async () => {
    const user = await signInUser(app);
    const { questId } = await endedStepQuest(user);

    setClock(LATER_TODAY);
    const today = await getQuests(app, user);
    setClock(NEXT_DAY);
    const nextDay = await getQuests(app, user);

    expect(today.body).toMatchObject([{ id: questId, done: false, subQuests: [{ ended: true }] }]);
    expect(nextDay.body).toEqual([]);
  });

  it('is listed again as not ended when a Holder moves its step later', async () => {
    const user = await signInUser(app);
    const { questId, subQuestId } = await endedStepQuest(user);
    setClock(NEXT_DAY);
    expect(await listedIds(user)).toEqual([]);

    const moved = { title: '스터디', startsAt: '2031-03-11T10:00:00+09:00', endsAt: '2031-03-11T12:00:00+09:00' };
    expect((await editSubQuest(app, user, { questId, subQuestId }, moved)).status).toBe(200);

    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, subQuests: [{ ended: false }] }]);
  });

  it('stays listed when marked done, as any Quest', async () => {
    const user = await signInUser(app);
    const { questId } = await endedStepQuest(user);
    setClock(LATER_TODAY);

    await markDone(app, user, questId);

    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, done: true }]);
  });

  it('is in no list of recruiting Quests', async () => {
    const [user, reader] = await Promise.all([signInUser(app), signInUser(app)]);
    const { questId } = await endedStepQuest(user, { joinPolicy: 'open', board: 'hobby' });
    setClock(LATER_TODAY);

    const response = await getRecruitingQuests(app, reader);

    expect(response.status).toBe(200);
    expect(z.array(z.object({ id: z.string() })).parse(response.body)).not.toContainEqual(
      expect.objectContaining({ id: questId }),
    );
  });
});

describe('The Quest list', () => {
  it('leaves out a Quest whose Sub Quests are all cancelled, which can still be read', async () => {
    const user = await signInUser(app);
    const ahead = await questFor(app, user, (await storeEvent(prisma)).id);
    const event = await storeEvent(prisma);
    const { questId } = await questFor(app, user, event.id);

    await prisma.globalEvent.update({ where: { id: event.id }, data: { state: 'cancelled' } });

    expect((await getQuests(app, user)).body).toMatchObject([{ id: ahead.questId }]);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ subQuests: [{ cancelled: true, ended: true }] });
  });

  it('leaves out a Quest that ended on an earlier day in Korea, done or not', async () => {
    const user = await signInUser(app);
    const { questId } = await endedStepQuest(user);
    await markDone(app, user, questId);

    setClock(NEXT_DAY);

    expect((await getQuests(app, user)).body).toEqual([]);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true, subQuests: [{ ended: true }] });
  });

  it('is empty for a User who holds no Quest', async () => {
    const user = await signInUser(app);

    expect((await getQuests(app, user)).body).toEqual([]);
  });
});
