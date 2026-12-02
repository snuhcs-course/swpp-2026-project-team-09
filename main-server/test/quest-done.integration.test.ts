/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { signInUser, type TestUser } from './friends.js';
import {
  connectToDatabase,
  getQuest,
  getQuests,
  markDone,
  questFor,
  stepEndingAt,
  storeEvent,
  subQuestIn,
  unmarkDone,
} from './quests.js';
import { refused, SignalWatcher, signalsWhile } from './signals.js';
import { startApp } from './start-app.js';

let app: INestApplication<Server>;
let prisma: PrismaClient;
let watcher: SignalWatcher;

beforeAll(async () => {
  [app, watcher] = await Promise.all([startApp(inject('settings')), SignalWatcher.start()]);
  prisma = connectToDatabase();
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await prisma.$disconnect();
  await watcher.stop();
  await app.close();
});

const HOUR = 60 * 60 * 1000;

// Moves the time by which Sub Quests end and at which a Quest is marked done.
function setClock(at: Date): void {
  vi.spyOn(app.get<Clock>(CLOCK), 'now').mockReturnValue(at);
}

// Who holds a Quest for a new Global Event, and a second Holder of it, as a match or a Party gives.
async function sharedQuest(): Promise<{ user: TestUser; other: TestUser; questId: string }> {
  const [user, other] = await Promise.all([signInUser(app), signInUser(app)]);
  const event = await storeEvent(prisma);
  const { questId } = await questFor(app, user, event.id);
  await prisma.questHolder.create({ data: { questId, userId: other.id, globalEventId: event.id } });
  return { user, other, questId };
}

async function doneAtOf(questId: string, userId: string): Promise<Date | null> {
  const holder = await prisma.questHolder.findUniqueOrThrow({ where: { questId_userId: { questId, userId } } });
  return holder.doneAt;
}

describe('A Sub Quest with an end time', () => {
  it('is ended once the end time has passed, and not before', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma, { endsAt: null })).id);
    const endsAt = new Date(Date.now() + 3 * HOUR);
    await subQuestIn(app, user, questId, stepEndingAt('카페', endsAt));

    setClock(new Date(endsAt.getTime() - 1));
    const before = await getQuest(app, user, questId);
    setClock(endsAt);
    const after = await getQuest(app, user, questId);

    expect(before.body).toMatchObject({
      subQuests: [
        { completion: 'by_hand', ended: false },
        { completion: 'by_time', ended: false },
      ],
    });
    expect(after.body).toMatchObject({ subQuests: [{ ended: false }, { ended: true }] });
  });

  it('has no mark of done of its own', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    await subQuestIn(app, user, questId, { title: '카페' });
    await markDone(app, user, questId);

    const response = await getQuest(app, user, questId);

    const { subQuests } = z.object({ subQuests: z.array(z.looseObject({})) }).parse(response.body);
    expect(subQuests).toHaveLength(2);
    for (const subQuest of subQuests) {
      expect(subQuest).not.toHaveProperty('done');
    }
  });
});

describe('Marking a Quest done', () => {
  it('reads not done before it is marked', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: false });
    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, done: false }]);
  });

  it('marks it done for the User at the clock’s time, and keeps it listed and its steps not ended', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    const at = new Date(Date.now() + HOUR);
    setClock(at);

    const response = await markDone(app, user, questId);

    expect(response.status).toBe(204);
    expect(await doneAtOf(questId, user.id)).toEqual(at);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true, subQuests: [{ ended: false }] });
    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, done: true }]);
  });

  it('changes nothing when it is done already', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    const first = new Date(Date.now() + HOUR);
    setClock(first);
    await markDone(app, user, questId);
    setClock(new Date(first.getTime() + HOUR));

    const again = await markDone(app, user, questId);

    expect(again.status).toBe(204);
    expect(await doneAtOf(questId, user.id)).toEqual(first);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true });
  });
});

describe('A mark of done on a Quest of several Holders', () => {
  it('leaves the other Holders not done', async () => {
    const { user, other, questId } = await sharedQuest();

    await markDone(app, user, questId);

    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true });
    expect((await getQuest(app, other, questId)).body).toMatchObject({ done: false });
    expect((await getQuests(app, other)).body).toMatchObject([{ id: questId, done: false }]);
  });

  it('tells the User’s own devices only, and only of a change', async () => {
    const { user, other, questId } = await sharedQuest();

    const marked = await signalsWhile(app, watcher, 'quests-changed', () => markDone(app, user, questId));
    const repeated = await signalsWhile(app, watcher, 'quests-changed', () => markDone(app, user, questId));

    expect(marked).toEqual([{ name: 'quests-changed', userIds: [user.id] }]);
    expect(marked.some(({ userIds }) => userIds?.includes(other.id) === true)).toBe(false);
    expect(repeated).toEqual([]);
  });

  it('is refused to a User who is not a Holder, and for a Quest that does not exist', async () => {
    const [user, stranger] = await Promise.all([signInUser(app), signInUser(app)]);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    const notHeld = await markDone(app, stranger, questId);
    const unknown = await markDone(app, user, randomUUID());

    expect(notHeld.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect(unknown.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: false });
  });
});

describe('Undoing a mark of done', () => {
  it('reads not done again, and the Quest stays listed', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    await markDone(app, user, questId);

    const response = await unmarkDone(app, user, questId);

    expect(response.status).toBe(204);
    expect(await doneAtOf(questId, user.id)).toBeNull();
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: false });
    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, done: false }]);
  });

  it('changes nothing when it is not done, and tells nobody', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    const signals = await signalsWhile(app, watcher, 'quests-changed', async () => {
      expect((await unmarkDone(app, user, questId)).status).toBe(204);
    });

    expect(signals).toEqual([]);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: false });
  });

  it('leaves the other Holders’ marks as they were', async () => {
    const { user, other, questId } = await sharedQuest();
    await markDone(app, user, questId);
    await markDone(app, other, questId);

    const signals = await signalsWhile(app, watcher, 'quests-changed', () => unmarkDone(app, user, questId));

    expect(signals).toEqual([{ name: 'quests-changed', userIds: [user.id] }]);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: false });
    expect((await getQuest(app, other, questId)).body).toMatchObject({ done: true });
  });

  it('is refused to a User who is not a Holder', async () => {
    const [user, stranger] = await Promise.all([signInUser(app), signInUser(app)]);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    await markDone(app, user, questId);

    const notHeld = await unmarkDone(app, stranger, questId);

    expect(notHeld.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true });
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

  it('leaves out a Quest once the end times of its Sub Quests have passed, done or not', async () => {
    const user = await signInUser(app);
    const event = await storeEvent(prisma);
    const { questId } = await questFor(app, user, event.id);
    await markDone(app, user, questId);

    setClock(event.endsAt ?? new Date());

    expect((await getQuests(app, user)).body).toEqual([]);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ done: true, subQuests: [{ ended: true }] });
  });

  it('is empty for a User who holds no Quest', async () => {
    const user = await signInUser(app);

    expect((await getQuests(app, user)).body).toEqual([]);
  });
});
