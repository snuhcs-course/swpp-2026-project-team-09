/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { z } from 'zod';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { befriend, signInUser, TestUser } from './friends.js';
import {
  answerInvitation,
  answerJoinRequest,
  getInvitations,
  getJoinRequests,
  getSentInvitations,
  getSentJoinRequests,
  invitationOf,
  joinRequestOf,
  removeHolder,
  setQuest,
} from './quest-recruiting.js';
import { dropQuest, getQuest, getQuests, getRecruitingQuests, joinQuest, ownQuest } from './quests.js';
import { withAccessToken } from './sign-in.js';
import { refused, SignalWatcher, signalsWhile } from './signals.js';
import { startApp } from './start-app.js';
import { aClass, addClass } from './timetable.js';

// A Holder Note at PUT /quests/:questId/note over the started server, as the Quest's Holders and the others read it.

let app: INestApplication<Server>;
let watcher: SignalWatcher;

beforeAll(async () => {
  [watcher, app] = await Promise.all([SignalWatcher.start(), startApp(inject('settings'))]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await watcher.stop();
  await app.close();
});

const FIRST = '2026-11-29T09:00:00.000Z';
const LATER = '2026-11-29T09:10:00.000Z';

function setClock(at: string): void {
  vi.spyOn(app.get<Clock>(CLOCK), 'now').mockReturnValue(new Date(at));
}

function putNote(user: TestUser, questId: string, holderNote: string): request.Test {
  return withAccessToken(request(app.getHttpServer()).put(`/quests/${questId}/note`), user.accessToken).send({
    holderNote,
  });
}

async function note(user: TestUser, questId: string, words: string, at: string = FIRST): Promise<void> {
  setClock(at);
  await putNote(user, questId, words).expect(204);
}

interface Shared {
  leader: TestUser;
  minsu: TestUser;
  questId: string;
}

// An Open Quest of the Leader that 민수 joined.
async function sharedQuest(): Promise<Shared> {
  const [leader, minsu] = await Promise.all([signInUser(app), signInUser(app)]);
  const questId = await ownQuest(app, leader, { joinPolicy: 'open' });
  await joinQuest(app, minsu, questId).expect(201);
  return { leader, minsu, questId };
}

const questSchema = z.object({
  members: z.array(z.object({ user: z.object({ id: z.string() }), holderNote: z.unknown() })),
});

// Each member of the Quest with their Holder Note, as the reader gets it in the Quest and, the same, in the list.
async function notesOf(reader: TestUser, questId: string): Promise<[string, unknown][]> {
  const quest: unknown = (await getQuest(app, reader, questId).expect(200)).body;
  expect((await getQuests(app, reader).expect(200)).body).toEqual([quest]);
  return questSchema.parse(quest).members.map(({ user, holderNote }) => [user.id, holderNote]);
}

describe('A Holder Note', () => {
  it('is read by every Holder with the time it was written, in the Quest and in the list', async () => {
    const { leader, minsu, questId } = await sharedQuest();

    await note(minsu, questId, '회색 코트, 정문 왼쪽이에요');

    const notes = [
      [leader.id, null],
      [minsu.id, { text: '회색 코트, 정문 왼쪽이에요', notedAt: FIRST }],
    ];
    expect(await notesOf(leader, questId)).toEqual(notes);
    expect(await notesOf(minsu, questId)).toEqual(notes);
  });

  it('is replaced by what its writer writes next, and gone after the empty text', async () => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, '5분 늦어요');

    await note(minsu, questId, '거의 다 왔어요', LATER);
    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, { text: '거의 다 왔어요', notedAt: LATER }]);

    await note(minsu, questId, '', LATER);
    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, null]);
  });
});

describe('The signal of a Holder Note', () => {
  it('is quests-changed to every Holder after a change', async () => {
    const { leader, minsu, questId } = await sharedQuest();

    const written = await signalsWhile(app, watcher, 'quests-changed', () => note(minsu, questId, '5분 늦어요'));
    const cleared = await signalsWhile(app, watcher, 'quests-changed', () => note(minsu, questId, ''));

    const told = [{ name: 'quests-changed', userIds: [leader.id, minsu.id] }];
    expect(written).toEqual(told);
    expect(cleared).toEqual(told);
  });

  it.each([
    ['the words that are stored', '5분 늦어요'],
    ['no words when none are stored', ''],
  ])('is not sent for %s, and the time stays', async (_case, words) => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, words);
    const before = await notesOf(leader, questId);

    const signals = await signalsWhile(app, watcher, null, () => note(minsu, questId, words, LATER));

    expect(signals).toEqual([]);
    expect(await notesOf(leader, questId)).toEqual(before);
  });
});

describe('The words of a Holder Note', () => {
  it.each([
    ['spaces around and within', '  회색   코트  ', '회색 코트'],
    ['line breaks and other control characters', '\n회색 코트\r\n\t정문\u2028왼쪽\u0007\n', '회색 코트 정문 왼쪽'],
    ['a U+0000', '회색\u0000코트\u0000', '회색 코트'],
    ['40 characters', '가'.repeat(40), '가'.repeat(40)],
    ['40 emoji', '🧥'.repeat(40), '🧥'.repeat(40)],
    ['40 characters after trimming', `${' '.repeat(5)}${'가'.repeat(40)}\n`, '가'.repeat(40)],
  ])('with %s are kept as one trimmed line', async (_case, sent, kept) => {
    const { leader, minsu, questId } = await sharedQuest();

    await note(minsu, questId, sent);

    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, { text: kept, notedAt: FIRST }]);
  });

  it('that are spaces and line breaks alone clear it', async () => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, '5분 늦어요');

    await note(minsu, questId, ' \n ');

    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, null]);
  });

  it.each([
    ['41 characters', '가'.repeat(41)],
    ['41 emoji', '🧥'.repeat(41)],
  ])('of %s are refused with 400, and the one before stays', async (_case, words) => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, '5분 늦어요');

    await putNote(minsu, questId, words).expect(400);

    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, { text: '5분 늦어요', notedAt: FIRST }]);
  });
});

describe('Leaving a Holder Note', () => {
  it('is refused with 404 to an invited User, to one who declined and to a stranger', async () => {
    const { leader, questId } = await sharedQuest();
    const [invited, declined, stranger] = await Promise.all([signInUser(app), signInUser(app), signInUser(app)]);
    await Promise.all([befriend(app, leader, invited), befriend(app, leader, declined)]);
    await invitationOf(app, leader, questId, invited);
    await answerInvitation(app, declined, await invitationOf(app, leader, questId, declined), 'decline').expect(204);

    const responses = await Promise.all(
      [invited, declined, stranger].map((user) => putNote(user, questId, '5분 늦어요')),
    );

    const notFound = refused(404, 'QUEST_NOT_FOUND');
    expect(responses.map(({ status }) => status)).toEqual([404, 404, 404]);
    expect(responses.map(({ body }): unknown => body)).toMatchObject([notFound, notFound, notFound]);
    expect((await notesOf(leader, questId)).map(([, holderNote]) => holderNote)).toEqual([null, null, null, null]);
  });

  it('is refused with 409 in a Class Quest', async () => {
    const user = await signInUser(app);
    const { id } = await addClass(app, user.accessToken, aClass(null));

    const response = await putNote(user, id, '5분 늦어요');

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject(refused(409, 'CLASS_QUEST'));
  });

  it('is refused with 409 in a Quest taken alone', async () => {
    const user = await signInUser(app);
    const questId = await ownQuest(app, user, { takenAlone: true });

    const response = await putNote(user, questId, '5분 늦어요');

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject(refused(409, 'QUEST_TAKEN_ALONE'));
    expect(await notesOf(user, questId)).toEqual([[user.id, null]]);
  });
});

describe('A Holder Note once its writer is no Holder', () => {
  it('is gone after they leave, and after they join again', async () => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, '5분 늦어요');

    await dropQuest(app, minsu, questId).expect(204);
    expect(await notesOf(leader, questId)).toEqual([[leader.id, null]]);

    await joinQuest(app, minsu, questId).expect(201);
    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, null]);
  });

  it('is gone after the Leader removes them, and after the Leader takes them in again', async () => {
    const { leader, minsu, questId } = await sharedQuest();
    await note(minsu, questId, '5분 늦어요');

    await removeHolder(app, leader, questId, minsu.id).expect(204);
    expect(await notesOf(leader, questId)).toEqual([[leader.id, null]]);

    const requestId = await joinRequestOf(app, minsu, questId);
    await answerJoinRequest(app, leader, { questId, requestId }, 'accept').expect(204);
    expect(await notesOf(leader, questId)).toContainEqual([minsu.id, null]);
  });
});

describe('What tells of a Quest to one who does not hold it', () => {
  const WORDS = '회색 코트, 정문 왼쪽이에요';
  let leader: TestUser;
  let friend: TestUser;
  let questId: string;

  beforeAll(async () => {
    const shared = await sharedQuest();
    ({ leader, questId } = shared);
    friend = await signInUser(app);
    await befriend(app, leader, friend);
    await Promise.all([note(leader, questId, WORDS), note(shared.minsu, questId, WORDS)]);
  });

  function expectWithoutNotes(body: unknown): void {
    const text = JSON.stringify(body);
    expect(text).toContain(questId);
    expect(text).not.toContain('holderNote');
    expect(text).not.toContain(WORDS);
  }

  it('has no Holder Note in the list of recruiting Quests', async () => {
    expectWithoutNotes((await getRecruitingQuests(app, friend)).body);
  });

  it('has none in an invitation, its card and the Leader’s list of it', async () => {
    const invitationId = await invitationOf(app, leader, questId, friend);
    const card = withAccessToken(
      request(app.getHttpServer()).get(`/quest-invitations/${invitationId}`),
      friend.accessToken,
    );

    expectWithoutNotes((await getInvitations(app, friend)).body);
    expectWithoutNotes((await card.expect(200)).body);
    expect((await getSentInvitations(app, leader, questId)).text).not.toContain('holderNote');
  });

  it('has none in a request to join, and in the Leader’s list of it', async () => {
    const asker = await signInUser(app);
    await setQuest(app, leader, questId, { joinPolicy: 'approval' });
    await joinRequestOf(app, asker, questId);

    expectWithoutNotes((await getSentJoinRequests(app, asker)).body);
    expect((await getJoinRequests(app, leader, questId)).text).not.toContain('holderNote');
  });
});
