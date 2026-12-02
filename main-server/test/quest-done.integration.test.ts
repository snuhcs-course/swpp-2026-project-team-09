/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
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
  dropQuest,
  getQuest,
  getQuests,
  markDone,
  questFor,
  stepEndingAt,
  storeEvent,
  subQuestIn,
  unmarkDone,
} from './quests.js';
import { handOver } from './quest-recruiting.js';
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

// A Quest for a new Global Event led by `leader`, with `member` a second Holder, as a match or a Party gives.
async function sharedQuest(): Promise<{ leader: TestUser; member: TestUser; questId: string }> {
  const [leader, member] = await Promise.all([signInUser(app), signInUser(app)]);
  const event = await storeEvent(prisma);
  const { questId } = await questFor(app, leader, event.id);
  await prisma.questHolder.create({ data: { questId, userId: member.id, globalEventId: event.id } });
  return { leader, member, questId };
}

// Each Holder's own mark.
async function marksOf(questId: string): Promise<Record<string, Date | null>> {
  const holders = await prisma.questHolder.findMany({ where: { questId } });
  return Object.fromEntries(holders.map(({ userId, doneAt }) => [userId, doneAt]));
}

async function readsOf(user: TestUser, questId: string): Promise<unknown> {
  return (await getQuest(app, user, questId)).body;
}

const NOT_DONE = { done: false };
const DONE = { done: true };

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

  it('has no mark of done of its own: its `done`, kept for apps from before P06 ticket 190, is always false', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);
    await subQuestIn(app, user, questId, { title: '카페' });
    await markDone(app, user, questId);

    const response = await getQuest(app, user, questId);

    const { subQuests } = z.object({ subQuests: z.array(z.looseObject({})) }).parse(response.body);
    expect(subQuests).toHaveLength(2);
    for (const subQuest of subQuests) {
      expect(subQuest).toHaveProperty('done', false);
    }
  });
});

describe('A Quest not marked', () => {
  it('reads not done, in GET /quests/:id and GET /quests', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    expect(await readsOf(user, questId)).toMatchObject(NOT_DONE);
    expect((await getQuests(app, user)).body).toMatchObject([{ id: questId, ...NOT_DONE }]);
  });
});

describe('A mark of done', () => {
  it('is the presser’s own, Leader or member, at the clock’s time, and keeps the Quest listed and its steps not ended', async () => {
    const { leader, member, questId } = await sharedQuest();
    const at = new Date(Date.now() + HOUR);
    setClock(at);

    expect((await markDone(app, leader, questId)).status).toBe(204);

    expect(await marksOf(questId)).toEqual({ [leader.id]: at, [member.id]: null });
    expect(await readsOf(leader, questId)).toMatchObject({ ...DONE, subQuests: [{ ended: false }] });
    expect((await getQuests(app, leader)).body).toMatchObject([{ id: questId, ...DONE }]);
  });

  it('by the Leader does not show done for another Holder and tells only the Leader', async () => {
    const { leader, member, questId } = await sharedQuest();

    const signals = await signalsWhile(app, watcher, 'quests-changed', () => markDone(app, leader, questId));

    expect(signals).toEqual([{ name: 'quests-changed', userIds: [leader.id] }]);
    expect(await readsOf(member, questId)).toMatchObject(NOT_DONE);
    expect((await getQuests(app, member)).body).toMatchObject([{ id: questId, ...NOT_DONE }]);
  });

  it('by a member marks only theirs and tells only them', async () => {
    const { leader, member, questId } = await sharedQuest();
    const at = new Date(Date.now() + HOUR);
    setClock(at);

    const signals = await signalsWhile(app, watcher, 'quests-changed', () => markDone(app, member, questId));

    expect(signals).toEqual([{ name: 'quests-changed', userIds: [member.id] }]);
    expect(await marksOf(questId)).toEqual({ [leader.id]: null, [member.id]: at });
    expect(await readsOf(member, questId)).toMatchObject(DONE);
    expect(await readsOf(leader, questId)).toMatchObject(NOT_DONE);
  });

  it('is the one Holder’s own for a Quest held alone', async () => {
    const user = await signInUser(app);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    await markDone(app, user, questId);

    expect((await marksOf(questId))[user.id]).not.toBeNull();
    expect(await readsOf(user, questId)).toMatchObject(DONE);
  });
});

describe('A repeated mark of done', () => {
  it('changes nothing and tells nobody', async () => {
    const { leader, questId } = await sharedQuest();
    const first = new Date(Date.now() + HOUR);
    setClock(first);
    await markDone(app, leader, questId);
    setClock(new Date(first.getTime() + HOUR));

    const repeated = await signalsWhile(app, watcher, 'quests-changed', () => markDone(app, leader, questId));

    expect(repeated).toEqual([]);
    expect((await marksOf(questId))[leader.id]).toEqual(first);
  });
});

describe('Undoing a mark of done', () => {
  it('clears only the presser’s own, Leader or member, telling only them', async () => {
    const { leader, member, questId } = await sharedQuest();
    await markDone(app, member, questId);
    await markDone(app, leader, questId);

    const signals = await signalsWhile(app, watcher, 'quests-changed', () => unmarkDone(app, leader, questId));

    expect(signals).toEqual([{ name: 'quests-changed', userIds: [leader.id] }]);
    expect(await readsOf(leader, questId)).toMatchObject(NOT_DONE);
    expect(await readsOf(member, questId)).toMatchObject(DONE);
  });

  it('by a member leaves the Leader’s mark, and a second undoing changes nothing and tells nobody', async () => {
    const { leader, member, questId } = await sharedQuest();
    await markDone(app, leader, questId);
    await markDone(app, member, questId);

    const undone = await signalsWhile(app, watcher, 'quests-changed', () => unmarkDone(app, member, questId));
    const again = await signalsWhile(app, watcher, 'quests-changed', async () => {
      expect((await unmarkDone(app, member, questId)).status).toBe(204);
    });

    expect(undone).toEqual([{ name: 'quests-changed', userIds: [member.id] }]);
    expect(again).toEqual([]);
    expect(await readsOf(member, questId)).toMatchObject(NOT_DONE);
    expect(await readsOf(leader, questId)).toMatchObject(DONE);
  });
});

describe('Undoing a mark of done after becoming Leader', () => {
  it('works for a member who marked done and was then handed the Leader’s role', async () => {
    const { leader, member, questId } = await sharedQuest();
    await markDone(app, member, questId);
    expect((await handOver(app, leader, questId, member.id)).status).toBe(204);

    await unmarkDone(app, member, questId);

    expect(await readsOf(member, questId)).toMatchObject(NOT_DONE);
    expect((await marksOf(questId))[member.id]).toBeNull();
  });

  it('works for a member who marked done and became Leader when the Leader left', async () => {
    const { leader, member, questId } = await sharedQuest();
    await markDone(app, member, questId);
    expect((await dropQuest(app, leader, questId)).status).toBe(204);

    await unmarkDone(app, member, questId);

    expect(await readsOf(member, questId)).toMatchObject(NOT_DONE);
    expect(await marksOf(questId)).toEqual({ [member.id]: null });
  });
});

describe('Marking a Quest one does not hold', () => {
  it('is refused, both ways, and for a Quest that does not exist', async () => {
    const [user, stranger] = await Promise.all([signInUser(app), signInUser(app)]);
    const { questId } = await questFor(app, user, (await storeEvent(prisma)).id);

    const notHeld = await markDone(app, stranger, questId);
    const notHeldUndo = await unmarkDone(app, stranger, questId);
    const unknown = await markDone(app, user, randomUUID());

    expect(notHeld.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect(notHeldUndo.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect(unknown.body).toMatchObject(refused(404, 'QUEST_NOT_FOUND'));
    expect(await readsOf(user, questId)).toMatchObject(NOT_DONE);
  });
});
