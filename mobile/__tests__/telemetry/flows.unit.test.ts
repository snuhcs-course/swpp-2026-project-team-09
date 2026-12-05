/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { call } from '@/api/server/http';
import {
  actionPressed,
  forgetUser,
  newConversation,
  ORIGIN_MS,
  POLICY,
  type ReplyShape,
  replyCancelled,
  seatBooking,
  trackAction,
  trackReply,
} from '@/telemetry';
import { tabSeen } from '@/telemetry/flows';
import type { FakeClient } from '../support/posthog';
import { flowEvents, outsideRegistry, recorded, startUsage } from '../support/usage-actions';

// What ties a flow's events together (P08 ticket 18): the Assistant's conversation keeps one `context_id` with its
// turns, 새 대화 starts another; a button pressed under an answer makes it the origin of the next action, which carries
// the conversation's `context_id` and the answer's turn, and sends it as `X-Context-Id`; an action from no answer gets a
// fresh one, kept to its end.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;
const anything = (value: unknown): value is unknown => value !== undefined;
const TEXT: ReplyShape = { answer_kind: 'text', has_action: false, steps: 0 };
const PLAN: ReplyShape = { answer_kind: 'plan', has_action: true, steps: 0 };

let client: FakeClient;
let headers: (string | null)[];

beforeEach(() => {
  client = startUsage();
  newConversation();
  tabSeen('/main');
  headers = [];
  globalThis.fetch = jest.fn((_url: RequestInfo | URL, init?: RequestInit) => {
    headers.push(new Headers(init?.headers).get('X-Context-Id'));
    return Promise.resolve(new Response('{}', { status: 200 }));
  });
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  POLICY.flowOutsideAssistant = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
  jest.restoreAllMocks();
});

function ask(shape = TEXT): Promise<unknown> {
  return trackReply(
    () => shape,
    () => call('POST', '/assistant/messages', anything),
  );
}

function contexts(): unknown[] {
  return flowEvents(client).map(([, flow]) => flow.context_id);
}

describe("the Assistant's conversation", () => {
  it('keeps one context_id across its turns, counted from 1, and sends it as X-Context-Id', async () => {
    await ask();
    await ask();

    const [first] = contexts();
    expect(first).toMatch(UUID);
    expect(flowEvents(client)).toEqual([
      ['assistant_reply_requested', { context_id: first, turn: 1 }],
      ['assistant_reply_completed', { context_id: first, turn: 1 }],
      ['assistant_reply_requested', { context_id: first, turn: 2 }],
      ['assistant_reply_completed', { context_id: first, turn: 2 }],
    ]);
    expect(headers).toEqual([first, first]);
  });

  it('starts another at 새 대화, from turn 1', async () => {
    await ask();
    newConversation();
    await ask();

    const [first, , second] = contexts();
    expect(second).toMatch(UUID);
    expect(second).not.toBe(first);
    expect(flowEvents(client)[2]).toEqual(['assistant_reply_requested', { context_id: second, turn: 1 }]);
  });

  it("sends a cancel with the awaited turn, and the reply's kind, buttons and time once it comes", async () => {
    const reply = ask(PLAN);
    replyCancelled('stopped');
    await reply;

    const events = recorded(client).filter(({ event }) => event.startsWith('assistant_'));
    expect(events.map(({ event, properties }) => [event, properties.how ?? properties.answer_kind])).toEqual([
      ['assistant_reply_requested', undefined],
      ['assistant_reply_cancelled', 'stopped'],
      ['assistant_reply_completed', 'plan'],
    ]);
    expect(events[2]?.properties.duration_ms).toEqual(expect.any(Number));
  });
});

describe('an action started from an answer', () => {
  it("carries the answer's kind, its conversation's context_id and turn, to its end and to its request", async () => {
    await ask();
    await ask(PLAN);
    actionPressed('create');
    await trackAction({ action: 'party_creation', visibility: 'private' }, () => call('POST', '/quests', anything));

    const [conversation] = contexts();
    const flow = { origin: 'plan', context_id: conversation, turns: 2 };
    expect(flowEvents(client).slice(4)).toEqual([
      ['assistant_action_pressed', { context_id: conversation, turn: 2 }],
      ['party_creation_requested', flow],
      ['party_creation_completed', flow],
    ]);
    expect(headers).toEqual([conversation, conversation, conversation]);
  });

  it('is taken once: the next action is from no answer, and has no context_id while the policy names none', async () => {
    await ask(PLAN);
    actionPressed('save');
    await trackAction({ action: 'solo_plan_creation' }, () => call('POST', '/plans', anything));
    await trackAction({ action: 'party_join', how: 'joined_directly' }, () =>
      Promise.reject(new Error('refused')),
    ).catch(() => null);

    const [requested, failed] = flowEvents(client).slice(-2);
    expect(requested?.[1].origin).toBe('none');
    expect(requested?.[1]).not.toHaveProperty('context_id');
    expect(failed).toEqual(['party_join_failed', requested?.[1]]);
  });

  it('once the policy names it, the next action from no answer has a context_id of its own', async () => {
    POLICY.flowOutsideAssistant = true;
    await ask(PLAN);
    actionPressed('save');
    await trackAction({ action: 'solo_plan_creation' }, () => call('POST', '/plans', anything));
    await trackAction({ action: 'party_join', how: 'joined_directly' }, () =>
      Promise.reject(new Error('refused')),
    ).catch(() => null);

    const [conversation] = contexts();
    const [requested, failed] = flowEvents(client).slice(-2);
    expect(requested?.[1].origin).toBe('none');
    expect(requested?.[1].context_id).toMatch(UUID);
    expect(requested?.[1].context_id).not.toBe(conversation);
    expect(failed).toEqual(['party_join_failed', requested?.[1]]);
  });
});

describe('an origin forgotten', () => {
  it('is forgotten after 10 minutes, or when another tab opens', async () => {
    await ask(PLAN);
    actionPressed('book');
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + ORIGIN_MS + 1);
    seatBooking().booked();
    jest.restoreAllMocks();
    actionPressed('join');
    tabSeen('/party');
    await trackAction({ action: 'party_join', how: 'joined_directly' }, () => Promise.resolve(null));

    const origins = flowEvents(client)
      .filter(([event]) => !event.startsWith('assistant_'))
      .map(([event, flow]) => [event, flow.origin]);
    expect(origins).toEqual([
      ['seat_booking_requested', 'none'],
      ['seat_booking_completed', 'none'],
      ['party_join_requested', 'none'],
      ['party_join_completed', 'none'],
    ]);
  });

  it('a 가는 길 press starts no action', async () => {
    await ask(PLAN);
    actionPressed('route');
    await trackAction({ action: 'party_join', how: 'joined_directly' }, () => Promise.resolve(null));

    expect(flowEvents(client).at(-1)?.[1].origin).toBe('none');
  });
});

describe('a request outside a flow', () => {
  it('carries no X-Context-Id', async () => {
    await call('GET', '/quests', anything);

    expect(headers).toEqual([null]);
  });
});
