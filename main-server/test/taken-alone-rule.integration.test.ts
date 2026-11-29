/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { z } from 'zod';
import { befriend, signInUser, type TestUser } from './friends.js';
import { answerInvitation, cancelInvitation, changeQuest, getInvitations, invite } from './quest-recruiting.js';
import { getQuest, getQuests, makeQuest, place132 } from './quests.js';
import { withAccessToken } from './sign-in.js';
import { startApp } from './start-app.js';

// P06 ticket 84, the user (2026-11-29): "뿌리부터 고칠 수 있었으면 해", "룰 베이스로 하면 결함이 없었을텐데". Whether a Quest
// is taken alone was a flag stored when it was made, which nothing set when its 인원 was later brought down to one, so
// his Quests of one did not read as alone. It is now read by rule from the Quest as it is: Closed, one Holder, and no
// invitation waiting for an answer. Partitions: brought down to one with nobody invited; a Friend invited, who declines,
// whose invitation is cancelled, or who accepts; Open with one Holder. Expected values: `takenAlone` as the User's
// Quests and the Quest's room read it, which agree, and a Holder Note refused or taken.

let app: INestApplication<Server>;

beforeAll(async () => {
  app = await startApp(inject('settings'));
});

afterAll(async () => {
  await app.close();
});

const subQuest = {
  title: '저녁',
  startsAt: '2030-10-13T09:00:00.000Z',
  endsAt: '2030-10-13T10:00:00.000Z',
  place: { label: '자하연 앞', ...place132 },
};

const idOf = (body: unknown): string => z.object({ id: z.string() }).parse(body).id;

// `takenAlone` as the Quest's room reads it, after checking the User's Quests read the same.
async function aloneAsRead(user: TestUser, questId: string): Promise<boolean> {
  const room = z.object({ takenAlone: z.boolean() }).parse((await getQuest(app, user, questId)).body).takenAlone;
  const listed = z
    .array(z.object({ id: z.string(), takenAlone: z.boolean() }))
    .parse((await getQuests(app, user)).body)
    .find(({ id }) => id === questId)?.takenAlone;
  expect(listed).toBe(room);
  return room;
}

function writeNote(user: TestUser, questId: string): request.Test {
  return withAccessToken(request(app.getHttpServer()).put(`/quests/${questId}/note`), user.accessToken).send({
    holderNote: '10분 늦어요',
  });
}

async function invitationIdFor(friend: TestUser): Promise<string> {
  return z.array(z.object({ id: z.string() })).parse((await getInvitations(app, friend)).body)[0].id;
}

// A 비공개 Quest of four, made with nobody in it, and a Friend of its maker.
async function questOfFour(name: string): Promise<{ user: TestUser; friend: TestUser; questId: string }> {
  const user = await signInUser(app, { name, department: '경영학과' });
  const friend = await signInUser(app, { name: `${name}의 친구`, department: '화학부' });
  await befriend(app, user, friend);
  const questId = idOf((await makeQuest(app, user, { title: '저녁 같이', subQuest, capacity: 4 })).body);
  return { user, friend, questId };
}

describe('A 비공개 Quest whose 인원 is brought down to one', () => {
  it('is taken alone with nobody invited, and takes no Holder Note', async () => {
    const { user, questId } = await questOfFour('김민준');

    expect((await changeQuest(app, user, questId, { capacity: 1 })).status).toBe(200);

    expect(await aloneAsRead(user, questId)).toBe(true);
    expect((await writeNote(user, questId)).status).toBe(409);
  });
});

describe('A 비공개 Quest of one Holder and a Friend invited', () => {
  it('is not taken alone while the invitation waits', async () => {
    const { user, friend, questId } = await questOfFour('이서연');

    expect((await invite(app, user, questId, friend.id)).status).toBe(204);

    expect(await aloneAsRead(user, questId)).toBe(false);
  });

  it('is taken alone again once the Friend declines', async () => {
    const { user, friend, questId } = await questOfFour('박지훈');
    await invite(app, user, questId, friend.id);

    expect((await answerInvitation(app, friend, await invitationIdFor(friend), 'decline')).status).toBe(204);

    expect(await aloneAsRead(user, questId)).toBe(true);
  });

  it('is taken alone again once the invitation is cancelled', async () => {
    const { user, friend, questId } = await questOfFour('최수아');
    await invite(app, user, questId, friend.id);

    expect((await cancelInvitation(app, user, questId, await invitationIdFor(friend))).status).toBe(204);

    expect(await aloneAsRead(user, questId)).toBe(true);
  });

  it('is not taken alone once the Friend joins as a second Holder, and takes a Holder Note', async () => {
    const { user, friend, questId } = await questOfFour('정도윤');
    await invite(app, user, questId, friend.id);

    expect((await answerInvitation(app, friend, await invitationIdFor(friend), 'accept')).status).toBe(201);

    expect(await aloneAsRead(user, questId)).toBe(false);
    expect((await writeNote(user, questId)).status).toBe(204);
  });
});

describe('A 공개 Quest of one Holder', () => {
  it('is not taken alone: it recruits', async () => {
    const user = await signInUser(app, { name: '한예린', department: '수학과' });
    const made = await makeQuest(app, user, { title: '보드게임', subQuest, joinPolicy: 'open', board: 'hobby' });

    expect(await aloneAsRead(user, idOf(made.body))).toBe(false);
  });
});
