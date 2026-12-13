/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { putConsent } from './consent.js';
import { befriend, signInUser, type TestUser } from './friends.js';
import {
  answerInvitation,
  answerJoinRequest,
  enter,
  invitationOf,
  joinRequestOf,
  partyOf,
  sharedQuest,
} from './parties.js';
import { withAccessToken } from './sign-in.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// The beta test's spare usage events of the Party and 한마디 (P08 ticket 18), through the started server and a stand-in
// for PostHog's client: party_activated for the opener, party_entered for each later member by each way in, and
// holder_note_saved, never with the note.

vi.setConfig({ testTimeout: 30_000 });

const posthog = new PostHogStub();
let app: INestApplication<Server>;

beforeAll(async () => {
  app = await startApp(
    { ...inject('settings'), ...usageSettings },
    [],
    undefined,
    undefined,
    [],
    undefined,
    undefined,
    {
      posthog: posthog.clients,
    },
  );
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  posthog.reset();
});

// The properties of the events of this name sent for the User, once `count` of them arrived.
async function eventsOf(user: TestUser, name: string, count = 1): Promise<object[]> {
  const named = (): object[] => posthog.of(user.id).flatMap((sent) => (sent.event === name ? [sent.properties] : []));
  await vi.waitFor(() => {
    expect(named().length).toBeGreaterThanOrEqual(count);
  });
  await settle();
  return named();
}

// A Quest of the Leader's that `friend` and `stranger` hold too: both are the Leader's Friends, not each other's. All
// three chose usage data.
async function questOfThree(): Promise<{ leader: TestUser; friend: TestUser; stranger: TestUser; questId: string }> {
  const [leader, friend, stranger] = await Promise.all([signInUser(app), signInUser(app), signInUser(app)]);
  await befriend(app, leader, friend);
  await befriend(app, leader, stranger);
  const questId = await sharedQuest(app, leader, [friend, stranger]);
  await Promise.all(
    [leader, friend, stranger].map((user) =>
      putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204),
    ),
  );
  return { leader, friend, stranger, questId };
}

const ENTERED_STRANGER = { stranger_to_members: true, source: 'server' };
const ENTERED_FRIEND = { stranger_to_members: false, source: 'server' };

describe('party_activated', () => {
  it("counts the Quest's three Holders, one pair of them not Friends, for the opener", async () => {
    const { leader, friend, questId } = await questOfThree();

    await partyOf(app, leader, { questId });

    expect(await eventsOf(leader, 'party_activated')).toEqual([{ holders: 3, strangers: true, source: 'server' }]);
    expect(posthog.of(friend.id).filter(({ event }) => event === 'party_activated')).toEqual([]);
  });

  it('counts no Holder for a Party without a Quest', async () => {
    const { leader } = await questOfThree();

    await partyOf(app, leader);

    expect(await eventsOf(leader, 'party_activated')).toEqual([{ holders: 0, strangers: false, source: 'server' }]);
  });
});

describe('party_entered', () => {
  it('is sent for each member who enters directly, with whether they are a stranger to the members', async () => {
    const { leader, friend, stranger, questId } = await questOfThree();
    const partyId = await partyOf(app, leader, { questId });

    await enter(app, friend, partyId);
    await enter(app, stranger, partyId);

    expect(await eventsOf(friend, 'party_entered')).toEqual([ENTERED_FRIEND]);
    expect(await eventsOf(stranger, 'party_entered')).toEqual([ENTERED_STRANGER]);
    expect(posthog.of(leader.id).filter(({ event }) => event === 'party_entered')).toEqual([]);
  });

  it('is sent for a member who accepted an invitation', async () => {
    const { leader, friend, stranger, questId } = await questOfThree();
    const partyId = await partyOf(app, leader, { questId });
    await enter(app, friend, partyId);
    const invitationId = await invitationOf(app, leader, stranger);

    expect((await answerInvitation(app, stranger, invitationId, 'accept')).status).toBe(201);

    expect(await eventsOf(stranger, 'party_entered')).toEqual([ENTERED_STRANGER]);
  });

  it('is sent for the User who asked, once the Leader accepts the request, and never for the Leader', async () => {
    const { leader, friend, stranger, questId } = await questOfThree();
    const partyId = await partyOf(app, leader, { questId, joinPolicy: 'approval' });
    await enter(app, friend, partyId);
    const requestId = await joinRequestOf(app, stranger, partyId);

    expect((await answerJoinRequest(app, leader, requestId, 'accept')).status).toBeLessThan(300);

    expect(await eventsOf(stranger, 'party_entered')).toEqual([ENTERED_STRANGER]);
    expect(posthog.of(leader.id).filter(({ event }) => event === 'party_entered')).toEqual([]);
  });
});

function putNote(user: TestUser, questId: string, holderNote: string): request.Test {
  return withAccessToken(request(app.getHttpServer()).put(`/quests/${questId}/note`), user.accessToken).send({
    holderNote,
  });
}

describe('holder_note_saved', () => {
  it("is sent for a 한마디 saved, with the Quest's visibility and whether a stranger holds it, never the words", async () => {
    const { friend, questId } = await questOfThree();

    await putNote(friend, questId, '회색 코트, 정문 왼쪽이에요').expect(204);

    const sent = await eventsOf(friend, 'holder_note_saved');
    expect(sent).toEqual([{ visibility: 'public', strangers_in_party: true, source: 'server' }]);
    expect(JSON.stringify(posthog.events)).not.toContain('회색 코트');
  });

  it('a Holder who is Friends with every other Holder sends no stranger', async () => {
    const { leader, questId } = await questOfThree();

    await putNote(leader, questId, '5분 늦어요').expect(204);

    expect(await eventsOf(leader, 'holder_note_saved')).toEqual([
      { visibility: 'public', strangers_in_party: false, source: 'server' },
    ]);
  });

  it('a 한마디 cleared, or saved again unchanged, sends nothing', async () => {
    const { friend, questId } = await questOfThree();
    await putNote(friend, questId, '5분 늦어요').expect(204);
    await eventsOf(friend, 'holder_note_saved');
    posthog.reset();

    await putNote(friend, questId, '5분 늦어요').expect(204);
    await putNote(friend, questId, '').expect(204);
    await settle();

    expect(posthog.of(friend.id).filter(({ event }) => event === 'holder_note_saved')).toEqual([]);
  });
});
