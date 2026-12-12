/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ServerCode } from '@/telemetry/events';
import type { FakeClient } from '../support/posthog';
import { clientReady, fakeAppState, forgetEnvironment, loadLayer as load, signIn, TOKEN } from '../support/usage-layer';

// The usage layer's events against the PostHog stand-in: when app_opened is sent, the route of screen_viewed, the
// properties every event carries, and what the registry lets `track` take.

jest.mock('expo-updates', () => ({ updateId: '0193A5C1-UPDATE', runtimeVersion: 'fingerprint-hash' }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { version: '1.0.4' } } }));

const mockAppState = fakeAppState();
const CONTEXT_ID = '3f2b8c1e-5d4a-4b6f-9e21-7c0d8a9b1f34';
jest.mock('react-native/Libraries/AppState/AppState', () => ({ __esModule: true, default: mockAppState }));

function loadLayer(token?: string): ReturnType<typeof load> {
  return load(token, mockAppState);
}

function questFull(code: ServerCode | null): ServerCode {
  if (code === null) {
    throw new Error('QUEST_FULL is a code of the main server');
  }
  return code;
}

function names(client: FakeClient): string[] {
  return client.events();
}

afterEach(() => {
  forgetEnvironment();
  jest.restoreAllMocks();
});

describe('app_opened', () => {
  it('is sent once when sending starts, and once at each return to the foreground', () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);

    loaded.moveApp('background');
    loaded.moveApp('active');
    loaded.moveApp('inactive');
    loaded.moveApp('active');
    // Not a return: the app was already in the foreground.
    loaded.moveApp('active');

    expect(names(client)).toEqual(['app_opened', 'app_opened', 'app_opened']);
  });

  it('is not sent at a return to the foreground while the switch is off', () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.allowUsage(false);
    loaded.moveApp('background');
    loaded.moveApp('active');
    expect(names(client)).toEqual([]);
  });
});

describe('screen_viewed', () => {
  it("holds the route's pattern with :id, never the value", () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.noteScreen('/room/[questId]');
    loaded.usage.noteScreen('/');
    const screens = client.queue.filter(({ event }) => event === 'screen_viewed');
    expect(screens.map(({ properties }) => properties.route)).toEqual(['/room/:id', '/']);
  });
});

describe('every event', () => {
  it('carries the build, the update, the version of its shape, the session and the screen, and nothing else', () => {
    process.env.EXPO_PUBLIC_RELEASE_TAG = 'snunow/app/26.11.26-1';
    process.env.EXPO_PUBLIC_RELEASE_COMMIT = 'abc123';
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.noteScreen('/room/[questId]');
    loaded.usage.track('party_join_failed', {
      how: 'joined_directly',
      origin: 'none',
      context_id: CONTEXT_ID,
      entry: 'party_board',
      reason: 'refused',
      code: questFull(loaded.events.serverCode('QUEST_FULL')),
    });

    const common = {
      source: 'app',
      app_version: '1.0.4',
      release_tag: 'snunow/app/26.11.26-1',
      release_commit: 'abc123',
      runtime_version: 'fingerprint-hash',
      platform: 'ios',
      ota_update_id: '0193A5C1-UPDATE',
      schema_version: 3,
      session_id: client.getSessionId(),
    };
    const captured = client.queue.filter(({ event }) => event !== '$identify');
    expect(captured.map(({ properties }) => properties)).toEqual([
      // Sent before the root layout told a screen.
      common,
      { route: '/room/:id', screen: '/room/:id', ...common },
      {
        how: 'joined_directly',
        origin: 'none',
        context_id: CONTEXT_ID,
        entry: 'party_board',
        reason: 'refused',
        code: 'QUEST_FULL',
        screen: '/room/:id',
        ...common,
      },
    ]);
  });
});

describe('the envelope (P08 ticket 19)', () => {
  it("carries the SDK's own session, the same on every event until a reset replaces it", () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.noteScreen('/main');
    loaded.usage.track('friend_panel_opened');

    const sessions = client.queue
      .filter(({ event }) => event !== '$identify')
      .map((sent) => sent.properties.session_id);
    expect(sessions).toEqual([client.getSessionId(), client.getSessionId(), client.getSessionId()]);
    expect(sessions[0]).toMatch(/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u);

    const before = client.getSessionId();
    loaded.user.forgetUser();
    signIn(loaded);
    expect(client.queue.at(-1)?.properties.session_id).toBe(client.getSessionId());
    expect(client.getSessionId()).not.toBe(before);
  });

  it('leaves the session out while the SDK has none to give, and when it gives no UUID', () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    const given = jest.spyOn(client, 'getSessionId');

    // Before the SDK read its storage it gives ''.
    given.mockReturnValue('');
    loaded.usage.track('friend_panel_opened');
    given.mockReturnValue('not a session');
    loaded.usage.track('friend_panel_opened');
    given.mockImplementation(() => {
      throw new Error('PostHog failed');
    });
    loaded.usage.track('friend_panel_opened');

    const sent = client.queue.filter(({ event }) => event === 'friend_panel_opened');
    expect(sent).toHaveLength(3);
    for (const { properties } of sent) {
      expect(properties).not.toHaveProperty('session_id');
    }
  });
});

describe("the envelope's screen, and the flush", () => {
  it('carries the screen the root layout last told, as a scrubbed route, also on an event of another screen', () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.noteScreen('/room/[questId]');
    loaded.usage.track('friend_panel_opened');
    loaded.usage.noteScreen('/party');
    loaded.usage.track('friend_panel_opened');

    const screens = client.queue.filter(({ event }) => event === 'friend_panel_opened');
    expect(screens.map(({ properties }) => properties.screen)).toEqual(['/room/:id', '/party']);
  });

  it('remembers the screen told while nothing was sent', () => {
    const loaded = loadLayer(TOKEN);
    loaded.usage.noteScreen('/events');
    const client = signIn(loaded);

    expect(client.queue.at(-1)).toMatchObject({ event: 'app_opened', properties: { screen: '/events' } });
  });

  it('flushes what is queued when the app goes to the background, and not while the switch is off', () => {
    const loaded = loadLayer(TOKEN);
    const client = signIn(loaded);
    loaded.usage.noteScreen('/main');

    loaded.moveApp('inactive');
    expect(client.calls.filter(([method]) => method === 'flush')).toEqual([]);
    loaded.moveApp('background');
    expect(client.calls.filter(([method]) => method === 'flush')).toEqual([['flush']]);
    expect(client.sent.map(({ event }) => event)).toEqual(['$identify', 'app_opened', 'screen_viewed']);

    loaded.moveApp('active');
    loaded.usage.allowUsage(false);
    loaded.moveApp('background');
    expect(client.calls.filter(([method]) => method === 'flush')).toEqual([['flush']]);
  });
});

describe('what a request carries (P08 ticket 19)', () => {
  it('is the session and the Release while events are sent, and neither before nor after', async () => {
    process.env.EXPO_PUBLIC_RELEASE_TAG = 'snunow/app/26.12.06-1';
    const loaded = loadLayer(TOKEN);
    expect(loaded.usage.requestTies()).toEqual({ sessionId: null, release: null });

    const client = signIn(loaded);
    await clientReady();
    expect(loaded.usage.requestTies()).toEqual({
      sessionId: client.heldSession(),
      release: 'snunow/app/26.12.06-1',
    });

    // A User who chose no usage data: the request carries what it carried before ticket 19.
    loaded.usage.allowUsage(false);
    expect(loaded.usage.requestTies()).toEqual({ sessionId: null, release: null });
  });

  it('has no Release in a build without one, and nothing without a token', async () => {
    const loaded = loadLayer();
    loaded.usage.allowUsage(true);
    loaded.user.identifyUser('0193a5c1-0000-7000-8000-000000000001');
    expect(loaded.usage.requestTies()).toEqual({ sessionId: null, release: null });

    const sending = loadLayer(TOKEN);
    const client = signIn(sending);
    await clientReady();
    expect(sending.usage.requestTies()).toEqual({ sessionId: client.heldSession(), release: null });
  });
});

describe('the registry', () => {
  it('takes a main server code only when it is one word of capitals', () => {
    const { events } = loadLayer(TOKEN);
    expect(events.serverCode('QUEST_FULL')).toBe('QUEST_FULL');
    expect(events.serverCode('Quest full')).toBeNull();
    expect(events.serverCode(null)).toBeNull();
  });

  it('refuses, at type level, a name outside it, a property it does not list and a free string', () => {
    // Checked by the app's type check; run here with no client, so nothing is captured.
    const { usage, events, posthog } = loadLayer();
    // @ts-expect-error -- not an event of the registry
    usage.track('button_pressed');
    // @ts-expect-error -- screen_viewed has no title
    usage.track('screen_viewed', { route: events.scrubbedRoute('/quests'), title: '파티' });
    // @ts-expect-error -- a route is made only by the layer's scrubbing
    usage.track('screen_viewed', { route: '/quests/42' });
    // @ts-expect-error -- app_opened takes no properties
    usage.track('app_opened', { route: events.scrubbedRoute('/') });
    // @ts-expect-error -- visibility is one of two words
    usage.track('party_creation_requested', { visibility: 'friends' });
    // @ts-expect-error -- code is there on refused only
    usage.track('seat_booking_failed', { reason: 'network', code: 'seat_taken' });
    expect(posthog.clients).toEqual([]);
  });
});
