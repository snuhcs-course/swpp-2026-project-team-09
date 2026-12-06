/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { fakeAppState, forgetEnvironment, loadLayer as load, signIn, TOKEN } from '../support/usage-layer';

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
  it("is the events' own, read without asking the SDK for it", () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    const asked = jest.spyOn(client, 'getSessionId');

    const named = [loaded.usage.requestTies(), loaded.usage.requestTies(), loaded.usage.requestTies()];

    expect(named.map(({ sessionId }) => sessionId)).toEqual(Array.from({ length: 3 }, () => client.heldSession()));
    expect(client.queue.at(-1)?.properties.session_id).toBe(client.heldSession());
    expect(asked).not.toHaveBeenCalled();
  });

  it('does not keep the session alive: after 3 hours of a request every 30 seconds, the next event starts a new one', () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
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
  it('is kept alive by events, as the SDK keeps it: a request 29 minutes after the last event still names it', () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
    const first = client.heldSession();

    later(20 * MINUTE);
    loaded.usage.track('friend_panel_opened');
    later(29 * MINUTE);

    expect(loaded.usage.requestTies().sessionId).toBe(first);
    later(2 * MINUTE);
    expect(loaded.usage.requestTies().sessionId).toBeNull();
  });

  it('is none once the session is 24 hours old, until the next event starts a new one', () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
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
  it('is none before the SDK holds a session, for a value that is no UUID, and when its storage throws', () => {
    const loaded = loadLayer();
    const client = signIn(loaded);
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
