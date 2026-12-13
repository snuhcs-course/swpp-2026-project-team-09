/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { PostHogOptions } from 'posthog-react-native';

// The stand-in for `posthog-react-native` that every test runs with (`jest-setup.ts`): no test may send usage data.
// It records the clients the usage layer makes and the calls on them, and models the queue as posthog-react-native
// 4.87.3 does (@posthog/core 1.69.2): an opted-out client queues nothing, `optOut()` only sets the flag and keeps
// what is queued, `reset()` clears the ids and the opt-out back to `defaultOptIn` and keeps the queue, and `flush()`
// sends what is queued. The session is modelled as `getSessionId()` keeps it there: each call writes the session's
// last time, and a call more than 30 minutes after the last one, or 24 hours after the session's start, starts a new
// session. A test reads it through `fakePostHog()`.

export interface Captured {
  event: string;
  distinctId: string;
  properties: Record<string, unknown>;
}

type Properties = Record<string, unknown>;

// The persisted properties the layer touches, by the values the SDK gives them.
const QUEUE = 'queue';
const SESSION_ID = 'session_id';
const SESSION_STARTED = 'session_start_timestamp';
const SESSION_LAST = 'session_timestamp';
const SESSION_IDLE_MS = 30 * 60 * 1000;
const SESSION_MAX_MS = 24 * 60 * 60 * 1000;

// The next client made is not ready until the test calls its `finishStarting()`: a client still reading its storage.
let heldBack = false;

export function holdNextClient(): void {
  heldBack = true;
}

export class FakeClient {
  readonly token: string;
  readonly options: PostHogOptions;
  // Every call, in order, by its method's name.
  readonly calls: [method: string, ...args: unknown[]][] = [];
  queue: Captured[] = [];
  // What a flush sent.
  readonly sent: Captured[] = [];
  private optedOutFlag: boolean | null = null;
  private distinctId = 'anonymous';
  // The sessions started so far, and the SDK's stored session: its id, its start and its last time.
  private sessions = 0;
  private readonly stored = new Map<string, unknown>();
  // Whether the client finished reading its storage and starting itself, and what waits for that (`ready()`). A client
  // is ready as it is made, unless the test held the next one back (`holdNextClient`).
  private started: boolean;
  private readonly waiting: (() => void)[] = [];

  constructor(token: string, options: PostHogOptions = {}) {
    this.token = token;
    this.options = options;
    this.started = !heldBack;
    heldBack = false;
  }

  // As posthog-react-native 4.87.3's: resolves once the client has read its storage and started itself.
  ready(): Promise<void> {
    if (this.started) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.waiting.push(resolve);
    });
  }

  // What the last run of the app left in the client's storage, as the SDK's memory holds it between reading its
  // storage and starting itself: a session, last used `ago` milliseconds before now.
  leftByLastRun(sessionId: string, ago = 0): void {
    const at = Date.now() - ago;
    this.stored.set(SESSION_ID, sessionId);
    this.stored.set(SESSION_STARTED, at);
    this.stored.set(SESSION_LAST, at);
  }

  // The client finished starting: as the SDK does without `enablePersistSessionIdAcrossRestart`, it clears the last
  // run's session first, and then whoever waited for `ready()` goes on.
  finishStarting(): void {
    this.stored.delete(SESSION_ID);
    this.stored.delete(SESSION_STARTED);
    this.stored.delete(SESSION_LAST);
    this.started = true;
    for (const resolve of this.waiting.splice(0)) {
      resolve();
    }
  }

  get optedOut(): boolean {
    return this.optedOutFlag ?? this.options.defaultOptIn === false;
  }

  optIn(): Promise<void> {
    this.calls.push(['optIn']);
    this.optedOutFlag = false;
    return Promise.resolve();
  }

  optOut(): Promise<void> {
    this.calls.push(['optOut']);
    this.optedOutFlag = true;
    return Promise.resolve();
  }

  identify(id: string, properties?: Properties): void {
    this.calls.push(['identify', id, properties]);
    const changed = id !== this.distinctId;
    this.distinctId = id;
    if (changed) {
      this.enqueue('$identify', properties ?? {});
    }
  }

  capture(event: string, properties?: Properties): void {
    this.calls.push(['capture', event, properties]);
    // The SDK reads the session for the event's own `$session_id`.
    this.touchedSession();
    this.enqueue(event, properties ?? {});
  }

  flush(): Promise<void> {
    this.calls.push(['flush']);
    this.sent.push(...this.queue.splice(0));
    return Promise.resolve();
  }

  reset(): void {
    this.calls.push(['reset']);
    this.optedOutFlag = null;
    this.distinctId = 'anonymous';
    this.stored.clear();
  }

  // As @posthog/core 1.69.2's: not a plain read. It starts a new session when there is none or the held one is past
  // a limit, and always writes the last time.
  getSessionId(): string {
    return this.touchedSession();
  }

  private touchedSession(): string {
    const now = Date.now();
    const held = this.stored.get(SESSION_ID);
    const last = Number(this.stored.get(SESSION_LAST) ?? 0);
    const started = Number(this.stored.get(SESSION_STARTED) ?? 0);
    let id = typeof held === 'string' ? held : null;
    if (id === null || now - last > SESSION_IDLE_MS || now - started > SESSION_MAX_MS) {
      this.sessions += 1;
      id = `0193a5c1-5e55-7000-8000-${String(this.sessions).padStart(12, '0')}`;
      this.stored.set(SESSION_ID, id);
      this.stored.set(SESSION_STARTED, now);
    }
    this.stored.set(SESSION_LAST, now);
    return id;
  }

  // The session the SDK holds, for a test's expectation: read, with nothing written.
  heldSession(): string | null {
    const held = this.stored.get(SESSION_ID);
    return typeof held === 'string' ? held : null;
  }

  getPersistedProperty(key: string): unknown {
    return this.stored.get(key);
  }

  setPersistedProperty(key: string, value: unknown): void {
    this.calls.push(['setPersistedProperty', key, value]);
    if (key === QUEUE && value === null) {
      this.queue = [];
    }
  }

  // The events captured, sent or not, by name.
  events(): string[] {
    return [...this.sent, ...this.queue].map(({ event }) => event).filter((event) => event !== '$identify');
  }

  private enqueue(event: string, properties: Properties): void {
    if (this.optedOut) {
      return;
    }
    this.queue.push({ event, distinctId: this.distinctId, properties });
  }
}

export interface FakePostHogModule {
  __esModule: true;
  default: jest.Mock<FakeClient, [string, PostHogOptions?]>;
  PostHogPersistedProperty: {
    Queue: string;
    OptedOut: string;
    SessionId: string;
    SessionStartTimestamp: string;
    SessionLastTimestamp: string;
  };
  // The clients made, in order.
  clients: FakeClient[];
  // Holds the next client made back from being ready (`holdNextClient`), in this stand-in's own module registry.
  holdNext: () => void;
}

// A new stand-in, for `jest.mock`'s factory.
export function postHogModule(): FakePostHogModule {
  const clients: FakeClient[] = [];
  const PostHog = jest.fn((token: string, options?: PostHogOptions) => {
    const client = new FakeClient(token, options);
    clients.push(client);
    return client;
  });
  return {
    __esModule: true,
    default: PostHog,
    PostHogPersistedProperty: {
      Queue: QUEUE,
      OptedOut: 'opted_out',
      SessionId: SESSION_ID,
      SessionStartTimestamp: SESSION_STARTED,
      SessionLastTimestamp: SESSION_LAST,
    },
    clients,
    holdNext: holdNextClient,
  };
}

// The stand-in the code under test was given, in this test's module registry.
export function fakePostHog(): FakePostHogModule {
  return jest.requireMock<FakePostHogModule>('posthog-react-native');
}

// The one client the layer made. Fails when it made none or more.
export function madeClient(posthog: FakePostHogModule): FakeClient {
  const [client, ...more] = posthog.clients;
  if (client === undefined || more.length > 0) {
    throw new Error(`The layer made ${posthog.clients.length} PostHog clients`);
  }
  return client;
}
