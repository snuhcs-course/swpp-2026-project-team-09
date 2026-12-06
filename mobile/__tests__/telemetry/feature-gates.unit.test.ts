/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { setPracticeOn } from '@/api/practice-on';
import { call } from '@/api/server/http';
import {
  actionPressed,
  allowUsage,
  forgetUser,
  newConversation,
  noteEventParty,
  noteEventsFilter,
  noteEventStarred,
  noteMapPressed,
  noteMapReady,
  noteNoticePressed,
  notePartyForm,
  notePostViewed,
  noteTabTourEnded,
  noteTabTourShown,
  noteTodayPressed,
  noteTourMove,
  ORIGIN_MS,
  POLICY,
  pushIdOf,
  type ReplyShape,
  seatBooking,
  track,
  trackAction,
  trackQuestChange,
  trackReply,
} from '@/telemetry';
import { tabSeen } from '@/telemetry/flows';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// The events and properties of P08 ticket 21 behind their gates of `POLICY`: while a gate is off, as all are until
// the privacy policy names what waits behind it, the events sent are those of the main line with nothing added, and a
// gate turned on adds exactly its own. A User who did not choose usage data sends nothing with every gate on.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const anything = (value: unknown): value is unknown => value !== undefined;
const PUSH_ID = 'c0ffee00-0000-4000-8000-000000000021';
const GATES = ['answerTopic', 'questLifecycle', 'tabs', 'pushSent', 'tour', 'performance'] as const;
const MEAL: ReplyShape = {
  answer_kind: 'plan',
  has_action: true,
  steps: 0,
  topic: 'meal',
  topics: ['meal', 'library_seat'],
  facts: { plans_offered: 3, people: 2, with_friends: true },
};

let client: FakeClient;
let requests: [path: string, contextId: string | null][];
let now = Date.now();

function turnAll(on: boolean): void {
  for (const gate of GATES) {
    POLICY[gate] = on;
  }
}

beforeEach(() => {
  now += 10 * ORIGIN_MS;
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  client = startUsage();
  newConversation();
  // No origin of an earlier test is kept.
  seatBooking().booked();
  tabSeen('/today');
  tabSeen('/main');
  client.queue = [];
  requests = [];
  globalThis.fetch = jest.fn((url: RequestInfo | URL, init?: RequestInit) => {
    const address = typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    requests.push([new URL(address).pathname, new Headers(init?.headers).get('X-Context-Id')]);
    return Promise.resolve(new Response('{}', { status: 200 }));
  });
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  turnAll(false);
  setPracticeOn(false);
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

async function ask(): Promise<void> {
  await trackReply(
    () => MEAL,
    () => call('POST', '/assistant/messages', anything),
  );
}

const save = (): Promise<unknown> =>
  trackAction({ action: 'solo_plan_creation' }, () => call('POST', '/quests/own', anything));

const markDone = (): Promise<unknown> => trackQuestChange('done', () => call('PUT', '/quests/1/done', anything));

// Everything ticket 21 has the screens say, once each.
async function useEverything(): Promise<void> {
  await ask();
  actionPressed('save', undefined, 'meal');
  await save();
  await markDone();
  noteEventStarred(true);
  noteEventsFilter('week');
  noteEventParty('find');
  notePostViewed('sheet', 'none');
  notePartyForm('new');
  noteNoticePressed('invitation');
  noteTodayPressed('quest_row');
  noteMapPressed('friend');
  noteMapReady(1234);
  noteTourMove({ kind: 'idle' }, { kind: 'running', at: { chapter: 0, step: 0 }, replay: true });
  noteTabTourShown('party', 0);
  noteTabTourEnded('party', 0);
  track('push_opened', { kind: 'invitation', ...pushIdOf(PUSH_ID) });
}

describe('while every gate is off', () => {
  it('each gate is off', () => {
    expect(GATES.map((gate) => POLICY[gate])).toEqual(GATES.map(() => false));
  });

  it("sends the main line's events with the main line's properties, and none of the new ones", async () => {
    setPracticeOn(true);
    await useEverything();

    expect(client.events()).toEqual([
      'assistant_reply_requested',
      'assistant_reply_completed',
      'assistant_action_pressed',
      'solo_plan_creation_requested',
      'solo_plan_creation_completed',
      'push_opened',
    ]);
    const [replied] = sentOf(client, 'assistant_reply_completed');
    expect(Object.keys(replied ?? {}).toSorted()).toEqual([
      'answer_kind',
      'context_id',
      'duration_ms',
      'has_action',
      'steps',
      'turn',
    ]);
    expect(Object.keys(sentOf(client, 'assistant_action_pressed')[0] ?? {}).toSorted()).toEqual([
      'answer_kind',
      'button',
      'context_id',
      'turn',
    ]);
    expect(Object.keys(sentOf(client, 'solo_plan_creation_completed')[0] ?? {}).toSorted()).toEqual([
      'context_id',
      'entry',
      'origin',
      'turns',
    ]);
    expect(sentOf(client, 'push_opened')).toEqual([{ kind: 'invitation' }]);
    expect(recorded(client).some(({ properties }) => 'practice' in properties)).toBe(false);
  });

  it('a change to a Quest is asked for as before, outside any flow', async () => {
    await markDone();

    expect(requests).toEqual([['/quests/1/done', null]]);
  });
});

describe('answerTopic turned on', () => {
  it("adds an answer's topic and shape, and the topic of the answer an action started from", async () => {
    POLICY.answerTopic = true;
    await ask();
    actionPressed('save', undefined, 'meal');
    await save();

    expect(sentOf(client, 'assistant_reply_completed')[0]).toMatchObject({
      answer_kind: 'plan',
      topic: 'meal',
      topics: ['meal', 'library_seat'],
      plans_offered: 3,
      people: 2,
      with_friends: true,
    });
    expect(sentOf(client, 'assistant_action_pressed')[0]).toMatchObject({
      button: 'save',
      answer_kind: 'plan',
      topic: 'meal',
      topics: ['meal', 'library_seat'],
    });
    expect(sentOf(client, 'solo_plan_creation_requested')[0]).toMatchObject({ origin: 'plan', origin_topic: 'meal' });
  });
});

describe('questLifecycle turned on', () => {
  it('sends the three stages of a change, in the flow its request carries', async () => {
    POLICY.questLifecycle = true;
    tabSeen('/today');
    await markDone();

    const [requested] = sentOf(client, 'quest_change_requested');
    expect(requested).toMatchObject({ change: 'done', origin: 'none', entry: 'today' });
    expect(sentOf(client, 'quest_change_completed')).toEqual([requested]);
    expect(requests).toEqual([['/quests/1/done', requested?.context_id]]);
  });

  it('tells a change that failed, and the failure still reaches the screen', async () => {
    POLICY.questLifecycle = true;
    globalThis.fetch = jest.fn(() =>
      Promise.resolve(new Response('{"code":"QUEST_NOT_FOUND","message":"x"}', { status: 404 })),
    );

    await expect(trackQuestChange('left', () => call('DELETE', '/quests/1/holders/me', anything))).rejects.toThrow();

    expect(sentOf(client, 'quest_change_failed')[0]).toMatchObject({ change: 'left', reason: 'refused' });
  });

  it('keeps the answer a change started from for the action after it', async () => {
    POLICY.questLifecycle = true;
    await ask();
    actionPressed('save');
    await markDone();
    await save();

    expect(sentOf(client, 'quest_change_requested')[0]).toMatchObject({ origin: 'plan', turns: 1 });
    expect(sentOf(client, 'solo_plan_creation_requested')[0]).toMatchObject({ origin: 'plan', turns: 1 });
  });
});

describe('the other gates turned on', () => {
  it('pushSent echoes the id of a push, and only a random id', () => {
    POLICY.pushSent = true;

    expect(pushIdOf(PUSH_ID)).toEqual({ push_id: PUSH_ID });
    expect(pushIdOf('오늘 점심 같이 먹어요')).toEqual({});
    expect(pushIdOf(42)).toEqual({});
  });

  it('performance times the actions that had no time, and the map once', async () => {
    POLICY.performance = true;
    await save();
    noteMapReady(1234.6);
    noteMapReady(99);

    expect(sentOf(client, 'solo_plan_creation_completed')[0]).toMatchObject({ duration_ms: 0 });
    expect(sentOf(client, 'map_ready_measured')).toEqual([{ ms: 1235 }]);
  });

  it("tour marks an event sent in the Tour's Practice", () => {
    POLICY.tour = true;
    setPracticeOn(true);
    track('friend_panel_opened');
    setPracticeOn(false);
    track('friend_panel_opened');

    expect(recorded(client).map(({ properties }) => properties.practice)).toEqual([true, undefined]);
  });

  it("tour marks a tab's own tour's events, sent in its Practice", () => {
    POLICY.tour = true;
    setPracticeOn(true);
    noteTabTourShown('party', 0);
    noteTabTourEnded('party', 0);
    setPracticeOn(false);

    expect(recorded(client).map(({ event, properties }) => [event, properties.practice])).toEqual([
      ['tab_tour_shown', true],
      ['tab_tour_ended', true],
    ]);
  });
});

describe('a User who did not choose usage data', () => {
  it('sends nothing with every gate on, and no flow on a request that had none', async () => {
    turnAll(true);
    allowUsage(false);
    await useEverything();

    expect(recorded(client)).toEqual([]);
    // As on the main line (P08 ticket 18), the reply's and the plan's requests name a flow whatever the choice; the
    // Quest's change, which had none there, has none.
    expect(requests.map(([path, contextId]) => [path, contextId === null])).toEqual([
      ['/assistant/messages', false],
      ['/quests/own', false],
      ['/quests/1/done', true],
    ]);
  });
});
