/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { CLOCK, type Clock } from '../src/quests/clock.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { putConsent } from './consent.js';
import { connect } from './containers.js';
import { befriend, signInUser, type TestUser } from './friends.js';
import { setFriendLevel, setMasterSwitch } from './location-sharing.js';
import { partyOfHolders, setPartySharing } from './parties.js';
import { answerInvitation, answerJoinRequest, endQuest, invitationOf, joinRequestOf } from './quest-recruiting.js';
import { dropQuest, joinQuest, ownQuest } from './quests.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// party_closed (P08 ticket 18) through the started server and a stand-in for PostHog's client: once per 파티, at its
// time's end (the minute's check, the clock moved) or its deletion, with its counts; and location_sharing_changed.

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

afterEach(() => {
  vi.restoreAllMocks();
});

function users(count: number): Promise<TestUser[]> {
  return Promise.all(Array.from({ length: count }, () => signInUser(app)));
}

async function choose(...chosen: TestUser[]): Promise<void> {
  await Promise.all(
    chosen.map((user) => putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204)),
  );
}

// Every party_closed sent for these Users. Another file's Users are left out: the minute's check reads the one database.
function closings(...ofUsers: TestUser[]): object[] {
  const ids = new Set(ofUsers.map(({ id }) => id));
  return posthog.events.flatMap(({ event, distinctId, properties }) =>
    event === 'party_closed' && ids.has(distinctId) ? [{ distinctId, ...properties }] : [],
  );
}

// Long enough for a deletion's event, which waits to see the deletion committed, to have been sent.
async function quiet(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 800);
  });
}

async function closedOnce(...ofUsers: TestUser[]): Promise<object[]> {
  await vi.waitFor(() => {
    expect(closings(...ofUsers).length).toBeGreaterThanOrEqual(1);
  });
  await quiet();
  return closings(...ofUsers);
}

// A 파티 of four, its Leader and one Holder entered each way; every pair Friends but the last two.
async function partyOfFour(): Promise<{ leader: TestUser; questId: string; others: TestUser[] }> {
  const [leader, direct, asked, invited] = await users(4);
  for (const [one, other] of [
    [leader, direct],
    [leader, asked],
    [leader, invited],
    [direct, asked],
    [direct, invited],
  ] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one Friend Request at a time
    await befriend(app, one, other);
  }
  const questId = await ownQuest(app, leader, { joinPolicy: 'open', capacity: 6 });
  await joinQuest(app, direct, questId).expect(201);
  await prisma.quest.update({ where: { id: questId }, data: { joinPolicy: 'approval' } });
  const requestId = await joinRequestOf(app, asked, questId);
  await answerJoinRequest(app, leader, { questId, requestId }, 'accept').expect(204);
  await answerInvitation(app, invited, await invitationOf(app, leader, questId, invited), 'accept').expect(201);
  await settle();
  posthog.reset();
  return { leader, questId, others: [direct, asked, invited] };
}

const FOUR = {
  members: 4,
  pairs_not_friends: 1,
  visibility: 'public',
  joined_directly: 1,
  joined_by_request: 1,
  joined_by_invitation: 1,
  source: 'server',
};

describe('party_closed at its deletion', () => {
  it('is sent once when the Leader removes the 파티, with its counts, for the Leader who chose usage data', async () => {
    const { leader, questId } = await partyOfFour();
    await choose(leader);

    await endQuest(app, leader, questId).expect(204);

    expect(await closedOnce(leader)).toEqual([{ distinctId: leader.id, ...FOUR, ended: 'deleted' }]);
  });

  it('goes to the earliest Holder who chose usage data when the Leader did not, and to nobody when none did', async () => {
    const { leader, questId, others } = await partyOfFour();
    await choose(others[1], others[2]);

    await endQuest(app, leader, questId).expect(204);
    expect(await closedOnce(leader, ...others)).toEqual([{ distinctId: others[1].id, ...FOUR, ended: 'deleted' }]);

    posthog.reset();
    const second = await partyOfFour();
    await endQuest(app, second.leader, second.questId).expect(204);
    await quiet();
    expect(closings(second.leader, ...second.others)).toEqual([]);
  });

  it('is sent when the last Holder leaves, counting that Holder alone; a Quest taken alone sends none', async () => {
    const [user] = await users(1);
    await choose(user);
    const questId = await ownQuest(app, user, { joinPolicy: 'open' });
    const alone = await ownQuest(app, user, { takenAlone: true });

    await dropQuest(app, user, alone).expect(204);
    await dropQuest(app, user, questId).expect(204);

    expect(await closedOnce(user)).toEqual([
      {
        distinctId: user.id,
        members: 1,
        pairs_not_friends: 0,
        visibility: 'public',
        joined_directly: 0,
        joined_by_request: 0,
        joined_by_invitation: 0,
        ended: 'deleted',
        source: 'server',
      },
    ]);
  });
});

describe('party_closed of a Holder added before joined_by', () => {
  it('leaves out the three joined_* counts rather than count them 0', async () => {
    const { leader, questId, others } = await partyOfFour();
    await prisma.questHolder.update({
      where: { questId_userId: { questId, userId: others[0].id } },
      data: { joinedBy: null },
    });
    await choose(leader);

    await endQuest(app, leader, questId).expect(204);

    expect(await closedOnce(leader)).toEqual([
      {
        distinctId: leader.id,
        members: 4,
        pairs_not_friends: 1,
        visibility: 'public',
        ended: 'deleted',
        source: 'server',
      },
    ]);
  });
});

describe('party_closed at its time', () => {
  it('is sent once when its last step ends, by one of two pods racing, and not again at its deletion', async () => {
    const { leader, questId } = await partyOfFour();
    await choose(leader);
    const clock = app.get<Clock>(CLOCK);
    vi.spyOn(clock, 'now').mockReturnValue(new Date(Date.now() + 3 * 86_400_000));
    // Imported as the application imports them, so that it finds them.
    const { PrismaService } = await import('../src/common/prisma.service.js');
    const { PartyClosings } = await import('../src/quests/party-closings.js');
    const { UsageService } = await import('../src/usage/usage.service.js');
    const { UsersService } = await import('../src/users/users.service.js');
    const otherPod = new PartyClosings(
      app.get(PrismaService),
      app.get(UsageService),
      app.get(UsersService),
      clock,
      app.get(ConfigService),
    );

    await Promise.all([app.get(PartyClosings).check(), otherPod.check()]);

    expect(await closedOnce(leader)).toEqual([{ distinctId: leader.id, ...FOUR, ended: 'time_over' }]);
    const stored = await prisma.quest.findUniqueOrThrow({ where: { id: questId } });
    expect(stored.closedSentAt).toBeInstanceOf(Date);

    posthog.reset();
    await endQuest(app, leader, questId).expect(204);
    await quiet();
    expect(closings(leader)).toEqual([]);
  });
});

describe('location_sharing_changed', () => {
  it('each change sends one event with its words, a repeat none, and a User who chose no none', async () => {
    const [user, friend, other] = await users(3);
    await befriend(app, user, friend);
    await befriend(app, other, friend);
    await setMasterSwitch(app, user, true).expect(204);
    await choose(user);

    await setMasterSwitch(app, user, false).expect(204);
    await setMasterSwitch(app, user, false).expect(204);
    await setFriendLevel(app, user, friend.id, 'exact').expect(204);
    await setFriendLevel(app, user, friend.id, 'exact').expect(204);
    await setFriendLevel(app, user, friend.id, 'timetable').expect(204);
    await setFriendLevel(app, other, friend.id, 'exact').expect(204);

    await vi.waitFor(() => {
      expect(posthog.events).toHaveLength(3);
    });
    await settle();
    expect(posthog.events.map(({ distinctId, properties }) => ({ distinctId, ...properties }))).toEqual([
      { distinctId: user.id, what: 'master', on: false, source: 'server' },
      { distinctId: user.id, what: 'friend', on: true, level: 'exact', source: 'server' },
      { distinctId: user.id, what: 'friend', on: false, level: 'timetable', source: 'server' },
    ]);
  });

  it("the Party's switch sends one event for a change, none for a repeat", async () => {
    const [leader, holder] = await users(2);
    await partyOfHolders(app, leader, [holder]);
    await choose(holder);

    await setPartySharing(app, holder, false).expect(204);
    await setPartySharing(app, holder, false).expect(204);

    await vi.waitFor(() => {
      expect(posthog.of(holder.id)).toHaveLength(1);
    });
    await settle();
    expect(posthog.of(holder.id).map(({ properties }) => properties)).toEqual([
      { what: 'party', on: false, source: 'server' },
    ]);
  });
});
