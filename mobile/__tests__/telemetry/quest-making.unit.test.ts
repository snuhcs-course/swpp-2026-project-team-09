/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { call } from '@/api/server/http';
import { allowUsage, forgetUser, POLICY, trackQuestChange, whileMaking } from '@/telemetry';
import { POLICY_VERSION } from '../support/policy-gates';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, sentOf, startUsage } from '../support/usage-actions';

// A 파티 made from a 행사 (pull request 1048's review, P08 ticket 22): attending makes the Quest, and the form then
// sets its recruiting and adds its steps with the requests a later change uses. Inside `whileMaking` those requests
// are part of the making: they send no `quest_change_*`, carry no flow of their own, and tell the main server so
// (`X-Usage-Part: making`), which then sends no `quest_changed` for them.

jest.mock('@/api/servers', () => ({ mainServerUrl: (): string => 'http://main.test' }));
jest.mock('@/auth/tokens', () => ({ heldTokens: jest.fn(() => null), keepTokens: jest.fn() }));
jest.mock('@/session/session-events', () => ({ endSession: jest.fn(), requireOnboarding: jest.fn() }));

const realFetch = globalThis.fetch;
const anything = (value: unknown): value is unknown => value !== undefined;

let client: FakeClient;
let requests: [path: string, part: string | null, flow: boolean][];

const settings = (): Promise<unknown> => trackQuestChange('settings', '1', () => call('PATCH', '/quests/1', anything));
const addStep = (): Promise<unknown> =>
  trackQuestChange('step_added', '1', () => call('POST', '/quests/1/sub-quests', anything));

// What the form does after attending a 행사 made the Quest.
async function fillIn(): Promise<void> {
  await settings();
  await addStep();
}

beforeEach(() => {
  client = startUsage();
  POLICY.questLifecycle = true;
  requests = [];
  globalThis.fetch = jest.fn((url: RequestInfo | URL, init?: RequestInit) => {
    const address = typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    const headers = new Headers(init?.headers);
    requests.push([new URL(address).pathname, headers.get('X-Usage-Part'), headers.has('X-Context-Id')]);
    return Promise.resolve(new Response('{}', { status: 200 }));
  });
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  POLICY.questLifecycle = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
  globalThis.fetch = realFetch;
});

describe("a Quest's settings and steps", () => {
  it('filled in while the Quest is made → no change event, and each request says it is part of the making', async () => {
    await whileMaking('1', fillIn);

    expect(recorded(client)).toEqual([]);
    expect(requests).toEqual([
      ['/quests/1', 'making', false],
      ['/quests/1/sub-quests', 'making', false],
    ]);
  });

  it('changed after the making, also after a making that failed → the change events, and no mark', async () => {
    await expect(whileMaking('1', () => Promise.reject(new Error('The step was refused')))).rejects.toThrow();

    await fillIn();

    expect(sentOf(client, 'quest_change_completed').map(({ change }) => change)).toEqual(['settings', 'step_added']);
    expect(requests).toEqual([
      ['/quests/1', null, true],
      ['/quests/1/sub-quests', null, true],
    ]);
  });
});

// Pull request 1049's review: the mark is of the Quest being made, so what the User does to another Quest in the
// meantime, or asks the main server for, is as it is at any other time.
describe('while another Quest is being made', () => {
  it("a Quest's changes → the change events, and no mark on its requests or on a request about no Quest", async () => {
    await whileMaking('2', async () => {
      await fillIn();
      await call('GET', '/friends', anything);
      await call('POST', '/quests/own', anything);
    });

    expect(sentOf(client, 'quest_change_completed').map(({ change }) => change)).toEqual(['settings', 'step_added']);
    expect(requests).toEqual([
      ['/quests/1', null, true],
      ['/quests/1/sub-quests', null, true],
      ['/friends', null, false],
      ['/quests/own', null, false],
    ]);
  });

  it('the Quest being made, filled in at the same time → no change event for it, and the mark on its requests only', async () => {
    await whileMaking('2', async () => {
      await trackQuestChange('settings', '2', () => call('PATCH', '/quests/2', anything));
      await trackQuestChange('done', '1', () => call('PUT', '/quests/1/done', anything));
    });

    expect(sentOf(client, 'quest_change_completed').map(({ change }) => change)).toEqual(['done']);
    expect(requests).toEqual([
      ['/quests/2', 'making', false],
      ['/quests/1/done', null, true],
    ]);
  });
});

describe('two makings of one Quest', () => {
  it('one ended → still marked until the other ends', async () => {
    const ends: (() => void)[] = [];
    const first = whileMaking(
      '1',
      () =>
        new Promise<void>((resolve) => {
          ends.push(resolve);
        }),
    );
    await whileMaking('1', () => Promise.resolve());

    await settings();
    ends[0]?.();
    await first;
    await settings();

    expect(requests).toEqual([
      ['/quests/1', 'making', false],
      ['/quests/1', null, true],
    ]);
  });
});

describe("a Quest's settings and steps, for a User the gate releases nothing for", () => {
  it.each([
    [
      'a consent of version 2',
      (): void => {
        allowUsage(true, POLICY_VERSION - 1);
      },
    ],
    [
      'no usage data chosen',
      (): void => {
        allowUsage(false, POLICY_VERSION);
      },
    ],
    [
      'the gate off',
      (): void => {
        POLICY.questLifecycle = false;
      },
    ],
  ])('filled in while the Quest is made, with %s → the requests as before, with no mark', async (_case, set) => {
    set();

    await whileMaking('1', fillIn);

    expect(recorded(client)).toEqual([]);
    expect(requests).toEqual([
      ['/quests/1', null, false],
      ['/quests/1/sub-quests', null, false],
    ]);
  });
});
