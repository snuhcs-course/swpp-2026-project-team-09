/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { INestApplication, Logger } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { z } from 'zod';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { signInUser, TestUser } from './friends.js';
import { sharedQuest } from './parties.js';
import { dropQuest, getQuest } from './quests.js';
import { withAccessToken } from './sign-in.js';
import { startApp } from './start-app.js';

// What a Holder Note leaves in the other Holders' Notifications. Each list is read right after the write's reply, which
// waits for them.

let app: INestApplication<Server>;

beforeAll(async () => {
  app = await startApp(inject('settings'));
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app.close();
});

const FIRST = '2026-11-29T18:00:00+09:00';
const LATER = '2026-11-29T18:10:00+09:00';

async function note(user: TestUser, questId: string, holderNote: string, at: string = FIRST): Promise<void> {
  vi.spyOn(app.get<Clock>(CLOCK), 'now').mockReturnValue(new Date(at));
  await withAccessToken(request(app.getHttpServer()).put(`/quests/${questId}/note`), user.accessToken)
    .send({ holderNote })
    .expect(204);
}

async function noticesOf(user: TestUser): Promise<unknown[]> {
  const response = await withAccessToken(request(app.getHttpServer()).get('/notifications'), user.accessToken);
  return z
    .array(z.looseObject({ kind: z.string() }))
    .parse(response.body)
    .filter(({ kind }) => kind === 'holder-note');
}

async function readAll(user: TestUser): Promise<void> {
  await withAccessToken(request(app.getHttpServer()).post('/notifications/read'), user.accessToken).expect(204);
}

interface Shared {
  leader: TestUser;
  seoyeon: TestUser;
  minsu: TestUser;
  questId: string;
}

// 김리더's Quest, which 이서연 and 민수 joined.
async function threeHolders(): Promise<Shared> {
  const [leader, seoyeon, minsu] = await Promise.all([
    signInUser(app, { name: '김리더', department: '컴퓨터공학부' }),
    signInUser(app, { name: '이서연', department: '경제학부' }),
    signInUser(app, { name: '민수', department: '수학과' }),
  ]);
  return { leader, seoyeon, minsu, questId: await sharedQuest(app, leader, [seoyeon, minsu]) };
}

describe('A Holder Note', () => {
  it('is told to each other Holder by its words alone, opening the room, and not to its writer', async () => {
    const { leader, seoyeon, minsu, questId } = await threeHolders();

    await note(seoyeon, questId, '5분 늦어요. 파란 에코백 들고 갈게요');

    const told = [
      {
        id: `holder-note:party:${questId}:${seoyeon.id}`,
        kind: 'holder-note',
        title: '이서연님의 한마디',
        ahead: null,
        line: '5분 늦어요. 파란 에코백 들고 갈게요',
        at: FIRST,
        url: `/main?card=room:${questId}`,
        read: false,
      },
    ];
    expect(await noticesOf(leader)).toEqual(told);
    expect(await noticesOf(minsu)).toEqual(told);
    expect(await noticesOf(seoyeon)).toEqual([]);
  });
});

describe('The notice of a Holder Note', () => {
  it('gives way to that of the words written next, which is unread again', async () => {
    const { leader, seoyeon, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');
    await readAll(leader);

    await note(seoyeon, questId, '거의 다 왔어요', LATER);

    expect(await noticesOf(leader)).toEqual([
      expect.objectContaining({ line: '거의 다 왔어요', at: LATER, read: false }),
    ]);
  });

  it('stays as it was, and read, when the same words are written again', async () => {
    const { leader, seoyeon, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');
    await readAll(leader);

    await note(seoyeon, questId, '5분 늦어요', LATER);

    expect(await noticesOf(leader)).toEqual([expect.objectContaining({ at: FIRST, read: true })]);
  });

  it('is taken out of every list when the words are cleared, and another member’s stays', async () => {
    const { leader, seoyeon, minsu, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');
    await note(minsu, questId, '회색 코트예요');

    await note(seoyeon, questId, '', LATER);

    expect(await noticesOf(leader)).toEqual([expect.objectContaining({ line: '회색 코트예요' })]);
    expect(await noticesOf(minsu)).toEqual([]);
  });
});

describe('The notice of a Holder Note, kept', () => {
  it('stays after its writer left', async () => {
    const { leader, seoyeon, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');

    await dropQuest(app, seoyeon, questId).expect(204);

    expect(await noticesOf(leader)).toEqual([expect.objectContaining({ line: '5분 늦어요' })]);
  });

  it('stays with a reader who left, also once its writer clears the words', async () => {
    const { seoyeon, minsu, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');

    await dropQuest(app, minsu, questId).expect(204);
    await note(seoyeon, questId, '', LATER);

    expect(await noticesOf(minsu)).toEqual([expect.objectContaining({ line: '5분 늦어요' })]);
  });

  it.each([
    ['kept', 'schedule', '거의 다 왔어요'],
    ['cancelled', 'cancel', ''],
  ] as const)('that cannot be %s leaves the write saved, with a warning without the words', async (_, call, words) => {
    const { leader, seoyeon, questId } = await threeHolders();
    await note(seoyeon, questId, '5분 늦어요');
    const { NotificationsService } = await import('../src/notifications/notifications.service.js');
    vi.spyOn(app.get(NotificationsService), call).mockRejectedValue(new Error('Failing row contains 5분 늦어요'));
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();

    await note(seoyeon, questId, words, LATER);

    // One for each of the two other Holders.
    expect(warn.mock.calls).toEqual(
      Array.from({ length: 2 }, () => ["A Holder's notice of a Holder Note was neither kept nor cancelled: Error"]),
    );
    expect((await getQuest(app, leader, questId).expect(200)).text).not.toContain('5분 늦어요');
  });
});
