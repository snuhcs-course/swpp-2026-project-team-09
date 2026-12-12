/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type PushService } from '../src/push/push.service.js';
import { type POLICY, POLICY_CONSENT_VERSION } from '../src/usage/usage-events.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { putConsent } from './consent.js';
import { storeConsentVersion } from './gates.js';
import { ExpoPushStub, madeUpPushToken, pushServiceOf, registerPushToken } from './expo-push.js';
import { befriend, signInUser, type TestUser } from './friends.js';
import { changeQuest, invite, removeHolder } from './quest-recruiting.js';
import { addSubQuest, dropQuest, joinQuest, markDone, ownQuest, stepEndingAt, unmarkDone } from './quests.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';
import { savedAnswer } from './walking-route.js';

// A Quest's changes and the pushes sent, in the usage data (P08 ticket 21), through the started server with stand-ins
// for PostHog's client and Expo's push service. Neither is sent while the privacy policy does not name it
// (`POLICY.questLifecycle`, `POLICY.pushSent`), and with the gates on neither is sent for a User who did not choose
// usage data. Only fixed words, counts and yes/no, and a push's random id: never a Quest's title or a push's words.

vi.setConfig({ testTimeout: 30_000 });

const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
const TITLE = '저녁 같이 먹어요';

const posthog = new PostHogStub();
const expo = new ExpoPushStub();
let app: INestApplication<Server>;
let push: PushService;
// The started app's own gates: startApp imports the server's modules afresh, so they are read after it.
let policy: typeof POLICY;

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, undefined, [], undefined, undefined, {
    posthog: posthog.clients,
    fetchExpo: expo.fetch,
  });
  push = await pushServiceOf(app);
  ({ POLICY: policy } = await import('../src/usage/usage-events.js'));
});

afterAll(async () => {
  await push.settled();
  await app.close();
});

beforeEach(() => {
  posthog.reset();
  expo.reset();
  expo.answers(savedAnswer('expo-push-ok'));
});

afterEach(async () => {
  await push.settled();
  policy.questLifecycle = false;
  policy.questMembers = false;
  policy.pushSent = false;
  policy.pushDevices = false;
});

// A User with this usage choice, under the documents that name the gates' values (P08 ticket 22), so that a gate a
// test turns on releases them, or under the documents of `version`.
async function user(usage: boolean, version = POLICY_CONSENT_VERSION): Promise<TestUser> {
  const signedIn = await signInUser(app);
  await putConsent(app, signedIn.accessToken, { version: CONSENT_VERSION, usage }).expect(204);
  await storeConsentVersion(app, signedIn.id, version);
  return signedIn;
}

// The properties of the User's events of this name, once everything started has reached the stand-in.
async function sentOf(of: TestUser, name: string): Promise<Record<string, unknown>[]> {
  await push.settled();
  await settle();
  return posthog.of(of.id).flatMap(({ event, properties }) => (event === name ? [{ ...properties }] : []));
}

// A Leader's Quest with one member, both Friends: the member joins, marks it done, clears the mark, and leaves.
async function useQuest(leader: TestUser, member: TestUser): Promise<void> {
  await befriend(app, leader, member);
  const questId = await ownQuest(app, leader, { title: TITLE, joinPolicy: 'open' });
  await joinQuest(app, member, questId).expect(201);
  await markDone(app, member, questId).expect(204);
  await unmarkDone(app, member, questId).expect(204);
  await dropQuest(app, member, questId).expect(204);
}

// A Leader invites a Friend who has a device registered, which pushes the invitation to the Friend.
async function pushInvitation(leader: TestUser, friend: TestUser): Promise<void> {
  await registerPushToken(app, friend.accessToken, madeUpPushToken());
  await befriend(app, leader, friend);
  const questId = await ownQuest(app, leader, { title: TITLE });
  expect((await invite(app, leader, questId, friend.id)).status).toBe(204);
  await push.settled();
}

// The data of each message Expo was handed.
function pushedData(): Record<string, unknown>[] {
  return expo.requests.flatMap(({ body }) =>
    (Array.isArray(body) ? body : []).map((message: { data?: Record<string, unknown> }) => message.data ?? {}),
  );
}

describe("a Quest's changes", () => {
  it('are not sent while the policy does not name them', async () => {
    const [leader, member] = await Promise.all([user(true), user(true)]);

    await useQuest(leader, member);

    expect(policy.questLifecycle).toBe(false);
    expect(await sentOf(member, 'quest_changed')).toEqual([]);
  });

  it('are sent for the User who made them, in fixed words, once the policy names them', async () => {
    policy.questLifecycle = true;
    const [leader, member] = await Promise.all([user(true), user(true)]);

    await useQuest(leader, member);

    const sent = await sentOf(member, 'quest_changed');
    expect(sent.map(({ change, party, hours_since_made }) => ({ change, party, hours_since_made }))).toEqual([
      { change: 'done', party: true, hours_since_made: 0 },
      { change: 'undone', party: true, hours_since_made: undefined },
      { change: 'left', party: true, hours_since_made: 0 },
    ]);
    expect(await sentOf(leader, 'quest_changed')).toEqual([]);
    expect(JSON.stringify(posthog.events)).not.toContain(TITLE);
  });

  it('are not sent for a User who did not choose usage data, with the gate on', async () => {
    policy.questLifecycle = true;
    const [leader, member] = await Promise.all([user(true), user(false)]);

    await useQuest(leader, member);

    await settle();
    expect(posthog.of(member.id)).toEqual([]);
  });
});

// P08 ticket 22: the documents before the policy's version name no change of a Quest, and no version a removal.
describe("a Quest's changes, by the consent version and the gate of a removal", () => {
  it('are not sent for a User who chose usage data under the documents before the ones that name them', async () => {
    policy.questLifecycle = true;
    const [leader, member] = await Promise.all([user(true), user(true, POLICY_CONSENT_VERSION - 1)]);

    await useQuest(leader, member);

    expect(await sentOf(member, 'quest_changed')).toEqual([]);
  });

  it("a member's removal is not sent while its own gate is off, and is the Leader's event once it is on, never the member's", async () => {
    policy.questLifecycle = true;
    const [leader, member, other] = await Promise.all([user(true), user(true), user(true)]);
    await befriend(app, leader, member);
    await befriend(app, leader, other);
    const questId = await ownQuest(app, leader, { title: TITLE, joinPolicy: 'open' });

    await joinQuest(app, member, questId).expect(201);
    await removeHolder(app, leader, questId, member.id).expect(204);
    expect(await sentOf(leader, 'quest_changed')).toEqual([]);
    expect(await sentOf(member, 'quest_changed')).toEqual([]);

    policy.questMembers = true;
    await joinQuest(app, other, questId).expect(201);
    await removeHolder(app, leader, questId, other.id).expect(204);
    expect(await sentOf(leader, 'quest_changed')).toMatchObject([{ change: 'removed', party: true }]);
    expect(await sentOf(other, 'quest_changed')).toEqual([]);
  });
});

// Pull request 1048's review: a 파티 made from a 행사 is filled in by the app right after attending made it, and
// that is no change after its making.
describe("a Quest's settings and steps filled in while the app makes it", () => {
  it('are not sent for a request the app marks as part of the making, and are sent for the same requests after it', async () => {
    policy.questLifecycle = true;
    const leader = await user(true);
    const questId = await ownQuest(app, leader, { title: TITLE });
    const step = stepEndingAt('모이기', new Date(Date.now() + 2 * 60 * 60 * 1000));

    await changeQuest(app, leader, questId, { capacity: 5 }).set('X-Usage-Part', 'making').expect(200);
    await addSubQuest(app, leader, questId, step).set('X-Usage-Part', 'making').expect(201);
    expect(await sentOf(leader, 'quest_changed')).toEqual([]);

    await changeQuest(app, leader, questId, { capacity: 6 }).set('X-Usage-Part', 'something else').expect(200);
    await addSubQuest(app, leader, questId, step).expect(201);
    await markDone(app, leader, questId).set('X-Usage-Part', 'making').expect(204);
    expect((await sentOf(leader, 'quest_changed')).map(({ change }) => change)).toEqual([
      'settings',
      'step_added',
      'done',
    ]);
  });
});

describe('a push sent', () => {
  it('is not recorded, and carries no id, while the policy does not name it', async () => {
    const [leader, friend] = await Promise.all([user(true), user(true)]);

    await pushInvitation(leader, friend);

    expect(policy.pushSent).toBe(false);
    expect(await sentOf(friend, 'push_sent')).toEqual([]);
    expect(pushedData()).toHaveLength(1);
    expect(pushedData()[0]).not.toHaveProperty('pushId');
  });

  it('is recorded for its User with its kind and the random id the push carries, and no count of devices', async () => {
    policy.pushSent = true;
    const [leader, friend] = await Promise.all([user(true), user(true)]);

    await pushInvitation(leader, friend);

    const [sent, ...more] = await sentOf(friend, 'push_sent');
    expect(more).toEqual([]);
    const { push_id: pushId, ...rest } = sent ?? {};
    expect(rest).toEqual({ kind: 'invitation', delivered: true, source: 'server' });
    expect(pushId).toMatch(UUID);
    expect(pushedData().map((data) => data.pushId)).toEqual([sent?.push_id]);
    expect(await sentOf(leader, 'push_sent')).toEqual([]);
    expect(JSON.stringify(posthog.events)).not.toContain(TITLE);
  });

  it('tells a push Expo did not take as not delivered, and its devices only once their own gate is on', async () => {
    policy.pushSent = true;
    policy.pushDevices = true;
    expo.fails(new Error('Expo is down'));
    const [leader, friend] = await Promise.all([user(true), user(true)]);

    await pushInvitation(leader, friend);

    expect(await sentOf(friend, 'push_sent')).toMatchObject([{ kind: 'invitation', devices: 1, delivered: false }]);
  });
});

// P08 ticket 22: the documents before the policy's version name no push sent, and no id in a push.
describe('a push sent, for the Users the gate releases nothing for', () => {
  it('is not recorded, and carries no id, for a User who chose usage data under the documents before the ones that name it', async () => {
    policy.pushSent = true;
    const [leader, friend] = await Promise.all([user(true), user(true, POLICY_CONSENT_VERSION - 1)]);

    await pushInvitation(leader, friend);

    expect(await sentOf(friend, 'push_sent')).toEqual([]);
    expect(pushedData()).toHaveLength(1);
    expect(pushedData()[0]).not.toHaveProperty('pushId');
  });

  it('is not recorded for a User who did not choose usage data, with the gate on', async () => {
    policy.pushSent = true;
    const [leader, friend] = await Promise.all([user(true), user(false)]);

    await pushInvitation(leader, friend);

    await settle();
    expect(pushedData()).toHaveLength(1);
    expect(pushedData()[0]).not.toHaveProperty('pushId');
    expect(posthog.of(friend.id)).toEqual([]);
  });
});
