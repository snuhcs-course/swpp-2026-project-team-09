/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { connectToDatabase } from './quests.js';
import { befriend, requestFriendship, sendFriendRequest, signInUser, type TestUser } from './friends.js';
import { acceptInviteLink, createInviteLink } from './invite-links.js';
import { keptNotifications } from './kept-notifications.js';
import { setMasterSwitch } from './location-sharing.js';
import { startApp } from './start-app.js';

const settings = inject('settings');
let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  app = await startApp(settings);
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

async function madeOf(user: TestUser): Promise<unknown[]> {
  return (await keptNotifications(app, user.id, { friendsMade: true })).filter(({ kind }) => kind === 'friends-made');
}

async function readOf(user: TestUser): Promise<boolean[]> {
  return (await keptNotifications(app, user.id, { friendsMade: true }))
    .filter(({ kind }) => kind === 'friends-made')
    .map(({ read }) => read);
}

async function ringsOf(user: TestUser): Promise<boolean[]> {
  const rows = await prisma.notification.findMany({ where: { userId: user.id, kind: 'friends-made' } });
  return rows.map(({ rings }) => rings);
}

function record(friend: TestUser, name: string, line: string): unknown {
  return expect.objectContaining({
    kind: 'friends-made',
    title: `${name}님과 친구가 됐어요`,
    line,
    url: `/main?card=friend:${friend.id}`,
  });
}

describe('Two Users becoming Friends', () => {
  it('keeps the record for both by an accepted request, and rings only the one who sent it', async () => {
    const sender = await signInUser(app, { name: '안진영', department: '컴퓨터공학부' });
    const receiver = await signInUser(app, { name: '한도경', department: '경영학과' });
    await Promise.all([setMasterSwitch(app, sender, true), setMasterSwitch(app, receiver, true)]);

    await befriend(app, sender, receiver);

    expect(await madeOf(receiver)).toEqual([record(sender, '안진영', '지금 있는 건물까지 서로 보여요')]);
    expect(await madeOf(sender)).toEqual([record(receiver, '한도경', '지금 있는 건물까지 서로 보여요')]);
    expect(await ringsOf(receiver)).toEqual([false]);
    expect(await ringsOf(sender)).toEqual([true]);
  });

  it('says only the Timetable shows while either Master Switch is off', async () => {
    const sender = await signInUser(app);
    const receiver = await signInUser(app, { name: '유지안', department: '경영학과' });
    await setMasterSwitch(app, sender, true);

    await befriend(app, sender, receiver);

    expect(await madeOf(sender)).toEqual([record(receiver, '유지안', '시간표만 서로 보여요')]);
  });
});

describe('Two Users becoming Friends by a link or crossed requests', () => {
  it('keeps it by an accepted Invite Link, ringing the one who sent the link', async () => {
    const sender = await signInUser(app, { name: '이서연', department: '경영학과' });
    const receiver = await signInUser(app, { name: '유지안', department: '경영학과' });
    const token = await createInviteLink(app, sender);

    expect((await acceptInviteLink(app, receiver, token)).status).toBe(204);

    expect(await madeOf(sender)).toEqual([record(receiver, '유지안', '시간표만 서로 보여요')]);
    expect(await madeOf(receiver)).toEqual([record(sender, '이서연', '시간표만 서로 보여요')]);
    expect(await ringsOf(sender)).toEqual([true]);
    expect(await ringsOf(receiver)).toEqual([false]);
  });

  it('keeps it when two requests cross, ringing the one whose request waited', async () => {
    const [first, second] = await Promise.all([signInUser(app), signInUser(app)]);
    await requestFriendship(app, first, second);

    expect((await sendFriendRequest(app, second, first.friendId)).status).toBe(201);

    expect(await ringsOf(first)).toEqual([true]);
    expect(await ringsOf(second)).toEqual([false]);
  });

  it('keeps nothing for a request still waiting', async () => {
    const [sender, receiver] = await Promise.all([signInUser(app), signInUser(app)]);

    await requestFriendship(app, sender, receiver);

    expect(await madeOf(sender)).toEqual([]);
    expect(await madeOf(receiver)).toEqual([]);
  });
});

describe("Whether a new friendship's record is read", () => {
  // P06-205: the one who accepted saw the friend sheet at that moment, yet found the record unread in 오늘.
  it('keeps it read for the one who accepted and unread for the other, by a request, a link and crossed requests', async () => {
    const [sender, receiver] = await Promise.all([signInUser(app), signInUser(app)]);
    await befriend(app, sender, receiver);
    const [linker, joiner] = await Promise.all([signInUser(app), signInUser(app)]);
    await acceptInviteLink(app, joiner, await createInviteLink(app, linker));
    const [first, second] = await Promise.all([signInUser(app), signInUser(app)]);
    await requestFriendship(app, first, second);
    await sendFriendRequest(app, second, first.friendId);

    expect(await readOf(receiver)).toEqual([true]);
    expect(await readOf(sender)).toEqual([false]);
    expect(await readOf(joiner)).toEqual([true]);
    expect(await readOf(linker)).toEqual([false]);
    expect(await readOf(second)).toEqual([true]);
    expect(await readOf(first)).toEqual([false]);
  });
});
