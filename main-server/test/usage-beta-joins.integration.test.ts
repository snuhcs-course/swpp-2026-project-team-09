/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { postFriendship } from './admin-users.js';
import { putConsent } from './consent.js';
import { connect } from './containers.js';
import { answerFriendRequest, befriend, requestFriendship, signInUser, type TestUser } from './friends.js';
import {
  answerInvitation,
  answerJoinRequest,
  invitationOf,
  joinRequestOf,
  withdrawJoinRequest,
} from './quest-recruiting.js';
import { acceptInviteLink, createInviteLink } from './invite-links.js';
import { joinQuest, makeQuest, ownQuest } from './quests.js';
import { signInAsAdministrator } from './sign-in.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// The beta test's usage data of joins and Friends (P08 ticket 18), through the started server and a stand-in for
// PostHog's client: the counts of Friends among a 파티's Holders, join requests and their answers, `same_party`, and
// the app's `context_id` of the request. The Users become Friends before they choose usage data, so that only the
// events under test are sent.

vi.setConfig({ testTimeout: 30_000 });

const posthog = new PostHogStub();
let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, undefined, [], undefined, undefined, { posthog: posthog.clients });
  prisma = connect(settings.DATABASE_URL);
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

beforeEach(() => {
  posthog.reset();
});

function users(count: number): Promise<TestUser[]> {
  return Promise.all(Array.from({ length: count }, () => signInUser(app)));
}

async function choose(...chosen: TestUser[]): Promise<void> {
  await Promise.all(
    chosen.map((user) => putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204)),
  );
}

async function chosenUsers(count: number): Promise<TestUser[]> {
  const chosen = await users(count);
  await choose(...chosen);
  return chosen;
}

// The events of this name sent for the User, once `count` of them arrived.
async function eventsOf(user: TestUser, name: string, count = 1): Promise<object[]> {
  const named = (): object[] => posthog.of(user.id).flatMap((sent) => (sent.event === name ? [sent.properties] : []));
  await vi.waitFor(() => {
    expect(named().length).toBeGreaterThanOrEqual(count);
  });
  await settle();
  return named();
}

// A 파티 of the Leader's with one other Holder, who is not the joiner's Friend; the joiner is the Leader's Friend.
async function partyWithStranger(policy: 'open' | 'approval' | 'closed'): Promise<{
  leader: TestUser;
  joiner: TestUser;
  questId: string;
}> {
  const [leader, holder, joiner] = await users(3);
  await befriend(app, leader, joiner);
  await befriend(app, leader, holder);
  const questId = await ownQuest(app, leader, { joinPolicy: 'open', capacity: 6 });
  await joinQuest(app, holder, questId).expect(201);
  if (policy !== 'open') {
    await prisma.quest.update({
      where: { id: questId },
      data: policy === 'closed' ? { joinPolicy: policy, board: null } : { joinPolicy: policy },
    });
  }
  await choose(leader, joiner);
  return { leader, joiner, questId };
}

const COUNTS = { friends_in_party: 1, strangers_in_party: 1, leader_was_friend: true, source: 'server' };

describe('party_join_completed', () => {
  it('a join of an Open Quest counts the Friends and the strangers among the other Holders', async () => {
    const { joiner, questId } = await partyWithStranger('open');

    await joinQuest(app, joiner, questId).expect(201);

    expect(await eventsOf(joiner, 'party_join_completed')).toEqual([{ how: 'joined_directly', ...COUNTS }]);
    expect(await prisma.questHolder.findFirst({ where: { questId, userId: joiner.id } })).toMatchObject({
      joinedBy: 'directly',
    });
  });

  it('an accepted invitation counts them the same', async () => {
    const { leader, joiner, questId } = await partyWithStranger('closed');
    const invitationId = await invitationOf(app, leader, questId, joiner);

    await answerInvitation(app, joiner, invitationId, 'accept').expect(201);

    expect(await eventsOf(joiner, 'party_join_completed')).toEqual([{ how: 'invitation_accepted', ...COUNTS }]);
    expect(await prisma.questHolder.findFirst({ where: { questId, userId: joiner.id } })).toMatchObject({
      joinedBy: 'invitation',
    });
  });

  it('an accepted join request counts them the same, and the Holders made with the Quest are created', async () => {
    const { leader, joiner, questId } = await partyWithStranger('approval');
    const requestId = await joinRequestOf(app, joiner, questId);

    await answerJoinRequest(app, leader, { questId, requestId }, 'accept').expect(204);

    expect(await eventsOf(joiner, 'party_join_completed')).toEqual([{ how: 'request_accepted', ...COUNTS }]);
    const holders = await prisma.questHolder.findMany({ where: { questId }, orderBy: { joinedAt: 'asc' } });
    expect(holders.map(({ joinedBy }) => joinedBy)).toEqual(['created', 'directly', 'request']);
  });
});

describe('party_join_requested and party_join_answered', () => {
  it('a request sends leader_was_friend for the asker; a decline sends its answer and whole minutes for the Leader', async () => {
    const { leader, joiner, questId } = await partyWithStranger('approval');

    const requestId = await joinRequestOf(app, joiner, questId);
    expect(await eventsOf(joiner, 'party_join_requested')).toEqual([{ leader_was_friend: true, source: 'server' }]);
    const sevenMinutesAgo = new Date(Date.now() - 7 * 60_000 - 5000);
    await prisma.questJoinRequest.update({ where: { id: requestId }, data: { sentAt: sevenMinutesAgo } });

    await answerJoinRequest(app, leader, { questId, requestId }, 'decline').expect(204);

    expect(await eventsOf(leader, 'party_join_answered')).toEqual([
      { answer: 'declined', minutes: 7, source: 'server' },
    ]);
  });

  it('a request withdrawn sends no answer', async () => {
    const { leader, joiner, questId } = await partyWithStranger('approval');
    const requestId = await joinRequestOf(app, joiner, questId);
    await eventsOf(joiner, 'party_join_requested');

    await withdrawJoinRequest(app, joiner, requestId).expect(204);

    await settle();
    expect(posthog.of(leader.id).filter(({ event }) => event === 'party_join_answered')).toEqual([]);
  });
});

const made = (sameParty: boolean): object => ({ how: 'request_accepted', same_party: sameParty, source: 'server' });

describe('same_party of friendship_creation_completed', () => {
  it('two Holders of one 파티 who become Friends send true for each; two with no common Quest, false', async () => {
    const [leader, holder, outsider] = await users(3);
    const questId = await ownQuest(app, leader, { joinPolicy: 'open' });
    await joinQuest(app, holder, questId).expect(201);
    await choose(leader, holder, outsider);

    await answerFriendRequest(app, holder, await requestFriendship(app, leader, holder), 'accept').expect(204);
    await answerFriendRequest(app, outsider, await requestFriendship(app, leader, outsider), 'accept').expect(204);

    expect(await eventsOf(holder, 'friendship_creation_completed')).toEqual([made(true)]);
    expect(await eventsOf(outsider, 'friendship_creation_completed')).toEqual([made(false)]);
    expect(await eventsOf(leader, 'friendship_creation_completed', 2)).toEqual([made(true), made(false)]);
  });
});

describe('context_id', () => {
  const party = {
    title: '저녁',
    subQuest: { title: '저녁', startsAt: new Date(Date.now() + 86_400_000).toISOString() },
  };
  const make = (user: TestUser, contextId: string): request.Test =>
    makeQuest(app, user, party).set('X-Context-Id', contextId);

  it("is the request's X-Context-Id on the events it sends", async () => {
    const [user] = await users(1);
    await choose(user);
    const contextId = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';

    await make(user, contextId).expect(201);

    expect(await eventsOf(user, 'party_creation_completed')).toEqual([
      { visibility: 'private', invited_count: 0, global_event: false, context_id: contextId, source: 'server' },
    ]);
  });

  it('is left out when the header is no UUID', async () => {
    const [user] = await users(1);
    await choose(user);

    await make(user, 'not-a-uuid; DROP TABLE').expect(201);

    expect(await eventsOf(user, 'party_creation_completed')).toEqual([
      { visibility: 'private', invited_count: 0, global_event: false, source: 'server' },
    ]);
  });

  it("goes only on the request's own User's events: a Leader's approval gives the applicant's none", async () => {
    const { leader, joiner, questId } = await partyWithStranger('approval');
    const requestId = await joinRequestOf(app, joiner, questId);
    await eventsOf(joiner, 'party_join_requested');
    const contextId = '5f2c8a1e-7b3d-4e9f-a6c0-2d4e6f8a0b1c';

    await answerJoinRequest(app, leader, { questId, requestId }, 'accept').set('X-Context-Id', contextId).expect(204);

    expect(await eventsOf(leader, 'party_join_answered')).toEqual([
      { answer: 'approved', minutes: 0, context_id: contextId, source: 'server' },
    ]);
    expect(await eventsOf(joiner, 'party_join_completed')).toEqual([{ how: 'request_accepted', ...COUNTS }]);
  });
});

describe('friendship_creation_completed of an Invite Link, and none of the admin site', () => {
  it('an accepted Invite Link sends invite_link_accepted once for each of the two Users', async () => {
    const [sender, receiver] = await chosenUsers(2);
    const token = await createInviteLink(app, sender);

    await acceptInviteLink(app, receiver, token).expect(204);

    const sent = { how: 'invite_link_accepted', same_party: false, source: 'server' };
    expect(await eventsOf(sender, 'friendship_creation_completed')).toEqual([sent]);
    expect(await eventsOf(receiver, 'friendship_creation_completed')).toEqual([sent]);
  });

  it("the admin site's befriending sends nothing", async () => {
    const [one, other] = await chosenUsers(2);
    const { accessToken } = await signInAsAdministrator(app);

    await postFriendship(app, accessToken, one.id, other.id).expect(204);

    await settle();
    expect([...posthog.of(one.id), ...posthog.of(other.id)]).toEqual([]);
  });
});
