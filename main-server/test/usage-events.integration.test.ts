/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { ask, postAssistantMessages } from './assistant.js';
import { putConsent, putUsageConsent } from './consent.js';
import { connect } from './containers.js';
import {
  answerFriendRequest,
  befriend,
  requestFriendship,
  sendFriendRequest,
  signInUser,
  type TestUser,
} from './friends.js';
import { answerInvitation, answerJoinRequest, invitationOf, joinRequestOf } from './quest-recruiting.js';
import { attend, joinQuest, ownQuest, storeEvent } from './quests.js';
import { NOW as ROOM_NOW, RoomStage } from './room-requests.js';
import { ScriptedModel } from './scripted-model.js';
import { startApp } from './start-app.js';
import { PostHogStub, POSTHOG_TOKEN, settle, usageSettings } from './usage.js';

// The main server's usage events through the started server, its database and a stand-in for PostHog's client: each
// closing stage once, for the right User, with its properties, after its work is stored; the flows that are not
// counted; and the account's consent read for each event.

const posthog = new PostHogStub();
const model = new ScriptedModel();
let app: INestApplication<Server>;
let prisma: PrismaClient;
const events: string[] = [];

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, model.model, [], undefined, undefined, {
    posthog: posthog.clients,
  });
  prisma = connect(settings.DATABASE_URL);
});

afterAll(async () => {
  await prisma.quest.deleteMany({ where: { globalEventId: { in: events } } });
  await prisma.globalEvent.deleteMany({ where: { id: { in: events } } });
  await prisma.$disconnect();
  await app.close();
});

beforeEach(() => {
  posthog.reset();
});

// A new User whose account agreed to the documents with usage data chosen.
async function chooser(): Promise<TestUser> {
  const user = await signInUser(app);
  await putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204);
  return user;
}

// Waits for the User's events to reach the stand-in, then for any other that was wrongly started.
async function sentFor(user: TestUser, count: number): Promise<object[]> {
  await vi.waitFor(() => {
    expect(posthog.of(user.id).length).toBeGreaterThanOrEqual(count);
  });
  await settle();
  return posthog.of(user.id);
}

// A 파티 made by the form: nobody invited, no Global Event.
const FORM_PRIVATE = { visibility: 'private', invited_count: 0, global_event: false };
const FORM_PUBLIC = { visibility: 'public', invited_count: 0, global_event: false };

const event = (name: string, properties: object = {}): object => ({
  event: name,
  properties: { ...properties, source: 'server' },
});

describe('With a token', () => {
  it('makes one client with the token', () => {
    expect(posthog.tokens).toEqual([POSTHOG_TOKEN]);
  });
});

describe('party_creation_completed', () => {
  it('a 파티 made by the form sends its visibility: private for a Closed Quest, public for an Open one', async () => {
    const user = await chooser();

    await ownQuest(app, user);
    await ownQuest(app, user, { joinPolicy: 'open' });

    const sent = await sentFor(user, 2);
    expect(sent).toEqual([
      { distinctId: user.id, ...event('party_creation_completed', FORM_PRIVATE) },
      { distinctId: user.id, ...event('party_creation_completed', FORM_PUBLIC) },
    ]);
  });

  it("a Global Event's new Quest sends one, and attending it again, which finds the User's Quest, sends nothing", async () => {
    const user = await chooser();
    const globalEvent = await storeEvent(prisma);
    events.push(globalEvent.id);

    await attend(app, user, globalEvent.id).expect(201);
    await attend(app, user, globalEvent.id).expect(201);

    expect(await sentFor(user, 1)).toEqual([
      { distinctId: user.id, ...event('party_creation_completed', { ...FORM_PRIVATE, global_event: true }) },
    ]);
  });
});

// The counts of a join into a 파티 its Leader holds alone.
const STRANGER_TO_LEADER = { friends_in_party: 0, strangers_in_party: 1, leader_was_friend: false };
const FRIEND_OF_LEADER = { friends_in_party: 1, strangers_in_party: 0, leader_was_friend: true };

describe('party_join_completed', () => {
  it('a join of an Open Quest sends joined_directly for the User who joined', async () => {
    const leader = await chooser();
    const user = await chooser();
    const questId = await ownQuest(app, leader, { joinPolicy: 'open' });

    await joinQuest(app, user, questId).expect(201);

    expect(await sentFor(user, 1)).toEqual([
      { distinctId: user.id, ...event('party_join_completed', { how: 'joined_directly', ...STRANGER_TO_LEADER }) },
    ]);
    expect(posthog.of(leader.id)).toEqual([
      { distinctId: leader.id, ...event('party_creation_completed', FORM_PUBLIC) },
    ]);
  });

  it('an accepted invitation sends invitation_accepted for the invited User', async () => {
    const leader = await chooser();
    const user = await chooser();
    await befriend(app, leader, user);
    const questId = await ownQuest(app, leader);
    const invitationId = await invitationOf(app, leader, questId, user);
    await sentFor(user, 1);
    posthog.reset();

    await answerInvitation(app, user, invitationId, 'accept').expect(201);

    expect(await sentFor(user, 1)).toEqual([
      { distinctId: user.id, ...event('party_join_completed', { how: 'invitation_accepted', ...FRIEND_OF_LEADER }) },
    ]);
    expect(posthog.of(leader.id)).toEqual([]);
  });
});

describe('party_join_completed of a join request', () => {
  it("the Leader's accepting a join request sends request_accepted for the User who asked, and its answer for the Leader", async () => {
    const leader = await chooser();
    const user = await chooser();
    const questId = await ownQuest(app, leader, { joinPolicy: 'approval' });
    const requestId = await joinRequestOf(app, user, questId);
    await sentFor(leader, 1);
    await sentFor(user, 1);
    posthog.reset();

    await answerJoinRequest(app, leader, { questId, requestId }, 'accept').expect(204);

    expect(await sentFor(user, 1)).toEqual([
      { distinctId: user.id, ...event('party_join_completed', { how: 'request_accepted', ...STRANGER_TO_LEADER }) },
    ]);
    expect(await sentFor(leader, 1)).toEqual([
      { distinctId: leader.id, ...event('party_join_answered', { answer: 'approved', minutes: 0 }) },
    ]);
  });
});

describe('party_join_completed of a booking party', () => {
  it("a booking party's invitation accepted through the room request's consent sends nothing", async () => {
    // The room requests' stage on this app, its clock on the day before the requests' Thursday.
    const stage = Object.assign(new RoomStage(), { app, prisma, clock: app.get<Clock>(CLOCK) });
    const now = vi.spyOn(stage.clock, 'now').mockReturnValue(ROOM_NOW);
    try {
      // Four people, which 그룹스터디룸 6인실 takes.
      const users = await stage.party(['사용부커', '사용친구', '사용둘', '사용셋'] as const, '20267');
      const [booker, friend, ...others] = users;
      await Promise.all(
        users.map((user) => putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204)),
      );
      const { id, questId } = await stage.made(booker, [friend, ...others]);
      await settle();
      posthog.reset();

      await stage.consent(friend, id).expect(200);
      await settle();

      expect(await stage.holderIds(questId)).toContain(friend.id);
      expect([...posthog.of(friend.id), ...posthog.of(booker.id)]).toEqual([]);
    } finally {
      now.mockRestore();
    }
  });
});

describe('friendship_creation_completed', () => {
  it('an accepted Friend Request sends request_accepted once for each of the two Users', async () => {
    const sender = await chooser();
    const receiver = await chooser();
    const requestId = await requestFriendship(app, sender, receiver);

    await answerFriendRequest(app, receiver, requestId, 'accept').expect(204);

    const how = { how: 'request_accepted', same_party: false };
    expect(await sentFor(sender, 1)).toEqual([
      { distinctId: sender.id, ...event('friendship_creation_completed', how) },
    ]);
    expect(posthog.of(receiver.id)).toEqual([
      { distinctId: receiver.id, ...event('friendship_creation_completed', how) },
    ]);
  });

  it('crossed Friend Requests send requests_crossed once for each, and the first request nothing', async () => {
    const first = await chooser();
    const second = await chooser();
    await sendFriendRequest(app, first, second.friendId).expect(201);

    await sendFriendRequest(app, second, first.friendId).expect(201);

    const how = { how: 'requests_crossed', same_party: false };
    expect(await sentFor(first, 1)).toEqual([{ distinctId: first.id, ...event('friendship_creation_completed', how) }]);
    expect(posthog.of(second.id)).toEqual([{ distinctId: second.id, ...event('friendship_creation_completed', how) }]);
  });
});

// The run's own record, `assistant_run_completed`, is sent beside it (usage-correlation.integration.test.ts).
const replies = (sent: object[]): object[] =>
  sent.filter((message) => 'event' in message && message.event === 'assistant_reply_completed');

describe('assistant_reply_completed', () => {
  it('a reply answered 200 sends one, with no property but the source', async () => {
    const user = await chooser();
    model.script({ text: '안녕하세요.' });

    await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(200);

    expect(replies(await sentFor(user, 2))).toEqual([{ distinctId: user.id, ...event('assistant_reply_completed') }]);
  });

  it('a reply the Assistant could not give (503) sends none', async () => {
    const user = await chooser();
    model.script({ error: new Error('The provider failed') });

    await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(503);

    expect(replies(await sentFor(user, 1))).toEqual([]);
  });
});

describe("The account's consent", () => {
  it('a User whose account agreed to no version sends nothing', async () => {
    const user = await signInUser(app);

    await ownQuest(app, user);

    await settle();
    expect(posthog.events).toEqual([]);
  });

  it('a User who chose no sends nothing', async () => {
    const user = await signInUser(app);
    await putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: false }).expect(204);

    await ownQuest(app, user);

    await settle();
    expect(posthog.events).toEqual([]);
  });

  it('the switch turned off sends nothing from the next event, and turned on again sends again', async () => {
    const user = await chooser();
    await ownQuest(app, user);
    await sentFor(user, 1);

    await putUsageConsent(app, user.accessToken, { usage: false }).expect(204);
    await ownQuest(app, user);
    await settle();
    expect(posthog.of(user.id)).toHaveLength(1);

    await putUsageConsent(app, user.accessToken, { usage: true }).expect(204);
    await ownQuest(app, user, { joinPolicy: 'open' });
    expect(await sentFor(user, 2)).toEqual([
      { distinctId: user.id, ...event('party_creation_completed', FORM_PRIVATE) },
      { distinctId: user.id, ...event('party_creation_completed', FORM_PUBLIC) },
    ]);
  });
});
