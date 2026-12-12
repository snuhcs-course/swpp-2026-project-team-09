/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { clientReady, fakeAppState, forgetEnvironment, loadLayer as load, signIn, TOKEN } from '../support/usage-layer';

// The session a request names (`X-Session-Id`, P08 ticket 19) against the PostHog stand-in, which keeps a session as
// the SDK does: `getSessionId()` writes the session's last time at each call, and starts a new session 30 minutes
// after the last call or 24 hours after the session's start. A request reads the session and writes nothing, so that
// requests alone do not keep a session alive.

jest.mock('expo-updates', () => ({ updateId: '0193A5C1-UPDATE', runtimeVersion: 'fingerprint-hash' }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { version: '1.0.4' } } }));

const mockAppState = fakeAppState();
jest.mock('react-native/Libraries/AppState/AppState', () => ({ __esModule: true, default: mockAppState }));

const START = Date.parse('2026-12-06T00:00:00Z');
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

function loadLayer(): ReturnType<typeof load> {
  return load(TOKEN, mockAppState);
}

// The clock moved on by `ms`, with nothing else happening.
function later(ms: number): void {
  jest.setSystemTime(Date.now() + ms);
}

beforeEach(() => {
  jest.useFakeTimers({ now: START });
});

afterEach(() => {
  jest.useRealTimers();
  forgetEnvironment();
  jest.restoreAllMocks();
});

describe('the session a request names', () => {
  it("is the events' own, read without asking the SDK for it", async () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    await clientReady();
    const asked = jest.spyOn(client, 'getSessionId');

    const named = [loaded.usage.requestTies(), loaded.usage.requestTies(), loaded.usage.requestTies()];

    expect(named.map(({ sessionId }) => sessionId)).toEqual(Array.from({ length: 3 }, () => client.heldSession()));
    expect(client.queue.at(-1)?.properties.session_id).toBe(client.heldSession());
    expect(asked).not.toHaveBeenCalled();
  });

  it('does not keep the session alive: after 3 hours of a request every 30 seconds, the next event starts a new one', async () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    await clientReady();
    const morning = client.heldSession();
    const named: (string | null)[] = [];

    // Location Sharing in the background: `uploadPosition` every 30 seconds, and no event.
    for (let sent = 0; sent < (3 * HOUR) / (30 * SECOND); sent += 1) {
      later(30 * SECOND);
      named.push(loaded.usage.requestTies().sessionId);
    }
    loaded.moveApp('background');
    loaded.moveApp('active');

    const opened = client.queue.at(-1);
    expect(opened?.event).toBe('app_opened');
    expect(opened?.properties.session_id).not.toBe(morning);
    expect(opened?.properties.session_id).toBe(client.heldSession());
    // The requests of the first 30 minutes named the session; those after it named none.
    expect(named.slice(0, 60)).toEqual(Array.from({ length: 60 }, () => morning));
    expect(named.slice(60).every((sessionId) => sessionId === null)).toBe(true);
    expect(loaded.usage.requestTies().sessionId).toBe(client.heldSession());
  });
});

describe("the session a request names, by the SDK's two limits", () => {
  it('is kept alive by events, as the SDK keeps it: a request 29 minutes after the last event still names it', async () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    await clientReady();
    const first = client.heldSession();

    later(20 * MINUTE);
    loaded.usage.track('friend_panel_opened');
    later(29 * MINUTE);

    expect(loaded.usage.requestTies().sessionId).toBe(first);
    later(2 * MINUTE);
    expect(loaded.usage.requestTies().sessionId).toBeNull();
  });

  it('is none once the session is 24 hours old, until the next event starts a new one', async () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    await clientReady();
    const first = client.heldSession();

    for (let minutes = 20; minutes <= 24 * 60; minutes += 20) {
      later(20 * MINUTE);
      loaded.usage.track('friend_panel_opened');
    }
    expect(client.heldSession()).toBe(first);
    later(MINUTE);

    expect(loaded.usage.requestTies().sessionId).toBeNull();
    loaded.usage.track('friend_panel_opened');
    expect(loaded.usage.requestTies().sessionId).toBe(client.heldSession());
    expect(client.heldSession()).not.toBe(first);
  });
});

describe('the session a request names, when the SDK has none to give', () => {
  it('is none before the SDK holds a session, for a value that is no UUID, and when its storage throws', async () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    await clientReady();
    const stored = jest.spyOn(client, 'getPersistedProperty');

    stored.mockReturnValue(null);
    expect(loaded.usage.requestTies().sessionId).toBeNull();
    stored.mockImplementation((key) => (key === 'session_id' ? 'not a session' : Date.now()));
    expect(loaded.usage.requestTies().sessionId).toBeNull();
    stored.mockImplementation(() => {
      throw new Error('PostHog failed');
    });
    expect(loaded.usage.requestTies().sessionId).toBeNull();
  });
});

// Pull request 1045's review: the SDK fills its memory from storage before it clears the last run's session, and a
// plain read of its storage does not wait for that. A request names no session until the client is ready.
describe('the session a request names, before the client is ready', () => {
  const LAST_RUN = '0193a5c1-5e55-7000-8000-00000000beef';

  it("is none while the client still holds the last run's session, and never that session", async () => {
    const loaded = loadLayer();
    loaded.posthog.holdNext();
    const client = signIn(loaded);
    client.leftByLastRun(LAST_RUN, MINUTE);
    await clientReady();

    // The last run's session is there to be read, and within the SDK's limits: only readiness holds it back.
    expect(client.heldSession()).toBe(LAST_RUN);
    expect(loaded.usage.requestTies().sessionId).toBeNull();

    client.finishStarting();
    expect(loaded.usage.requestTies().sessionId).toBeNull();
    await clientReady();
    // Ready, with the last run's session cleared: none until this run's first event starts one.
    expect(loaded.usage.requestTies().sessionId).toBeNull();

    loaded.usage.track('friend_panel_opened');
    const named = loaded.usage.requestTies().sessionId;
    expect(named).toBe(client.heldSession());
    expect(named).not.toBe(LAST_RUN);
    expect(named).not.toBeNull();
  });

  it('is none for good when the client never gets ready, and the events still go', async () => {
    const loaded = loadLayer();
    loaded.posthog.holdNext();
    const client = signIn(loaded);
    await clientReady();
    loaded.usage.track('friend_panel_opened');

    expect(loaded.usage.requestTies().sessionId).toBeNull();
    expect(client.events()).toContain('friend_panel_opened');
  });
});

// What the code ships (P08 ticket 22), read from the layer loaded anew: every other test starts with the gates off.
it('ships the gates the privacy policy names on and the two it does not name off, from consent version 3', () => {
  const { events } = loadLayer();

  expect(events.POLICY).toEqual({
    requestId: true,
    flowOutsideAssistant: true,
    answerTopic: true,
    answerDetail: false,
    questLifecycle: true,
    questMembers: false,
    tabs: true,
    partyStanding: false,
    pushSent: true,
    tour: true,
    performance: true,
  });
  expect(events.POLICY_CONSENT).toEqual({ version: 3 });
});
