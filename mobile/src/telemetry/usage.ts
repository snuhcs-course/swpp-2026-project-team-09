/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import PostHog, { type PostHogOptions, PostHogPersistedProperty } from 'posthog-react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { practiceOn } from '@/api/practice-on';
import { buildTags } from './build';
import {
  type CommonProperties,
  type EventName,
  type Gate,
  POLICY,
  POLICY_CONSENT,
  type PropertiesOf,
  SCHEMA_VERSION,
  type ScrubbedRoute,
  scrubbedRoute,
  uuidOrNull,
} from './events';

// The one place that hands usage data to PostHog (README.md, "Usage data"). Nothing is sent, or queued, unless the
// build has `EXPO_PUBLIC_POSTHOG_TOKEN`, a signed-in User is identified, and the phone's copy of the account's consent
// allows it (`allowUsage`). The client is made the first time all three hold, and opted out again the moment one of
// them stops.

// PostHog Cloud US. A constant, not a setting.
export const POSTHOG_HOST = 'https://us.i.posthog.com';

// PostHog's options, each checked against posthog-react-native 4.87.3's own reference (README.md, "Usage data").
// The app has no `PostHogProvider`, so neither touches nor screens are autocaptured: screens are the layer's own
// `screen_viewed`. `disableRemoteConfig` is not set: in 4.87.3 it is a no-op, and remote config is always loaded.
export function usageOptions(): PostHogOptions {
  return {
    host: POSTHOG_HOST,
    // Opted out until the layer opts in, and again after each `reset`.
    defaultOptIn: false,
    // `app_opened` is the layer's own.
    captureAppLifecycleEvents: false,
    preloadFeatureFlags: false,
    disableRemoteFeatureFlags: true,
    sendFeatureFlagEvent: false,
    disableSurveys: true,
    enableSessionReplay: false,
    // Errors go to Sentry, never to PostHog, whatever the project's remote config says.
    errorTracking: { autocapture: false },
    capturePushNotificationSubscriptions: false,
    capturePushNotificationOpened: false,
    disableGeoip: true,
    personProfiles: 'identified_only',
    // The device's properties stay off the person, which has none; they are still on each event.
    setDefaultPersonProperties: false,
    // A batch that fails is not tried again behind the switch's back: a network failure keeps it queued for the next
    // flush, where turning the switch off can still drop it.
    fetchRetryCount: 0,
  };
}

let client: PostHog | null = null;
// The client that finished reading its storage and starting itself (`ready()`), which is `client` soon after it is
// made. Until then what its storage holds is the last run's (`sessionForRequest`).
let readyClient: PostHog | null = null;
// The signed-in User's id, while one is identified.
let userId: string | null = null;
// The phone's copy of the account's consent allows usage data.
let allowed = false;
// The version of the legal documents that copy holds, or null for none (`released`).
let agreedVersion: number | null = null;
// The position 내 정보's switch was pressed to, while its request is on its way (`holdUsage`). It wins over `allowed`,
// so that a Lobby answer read before the account took the press cannot turn sending back on after the User said no.
let pressed: { chosen: boolean } | null = null;
// The client is opted in, for `identifiedAs`.
let sending = false;
let identifiedAs: string | null = null;
// Each change of `sending`, so that an opt-out's late work does not touch a newer opt-in.
let changes = 0;
let appState: AppStateStatus = AppState.currentState;
let watching = false;
// The scrubbed route of the screen showing, as the root layout last told it.
let screen: ScrubbedRoute | null = null;

function projectToken(): string {
  return (process.env.EXPO_PUBLIC_POSTHOG_TOKEN ?? '').trim();
}

// The PostHog SDK's own session, which it puts on every event as `$session_id` (posthog-react-native 4.87.3,
// `getSessionId()`): a UUID that 30 minutes without an event, 24 hours, or a `reset()` replaces. Null while nothing is
// sent, so that nothing of a User who did not choose usage data carries a session, and before the SDK read its
// storage, when it gives ''. `getSessionId()` is not a plain read: each call also writes the session's last time
// (@posthog/core 1.69.2, `posthog-core.js`), so it counts as activity. It is called for an event only, where the
// SDK's own capture calls it too.
function sessionId(): string | null {
  if (!sending || client === null) {
    return null;
  }
  try {
    return uuidOrNull(client.getSessionId());
  } catch {
    return null;
  }
}

// The SDK's two limits of a session, as `getSessionId()` applies them in @posthog/core 1.69.2: 30 minutes since the
// last event (`sessionExpirationTimeSeconds`, which the layer does not set) and 24 hours since its start
// (`_sessionMaxLengthSeconds`). To be read again when the SDK is upgraded.
export const SESSION_IDLE_MS = 30 * 60 * 1000;
export const SESSION_MAX_MS = 24 * 60 * 60 * 1000;

function storedTime(held: PostHog, key: PostHogPersistedProperty): number {
  const value = held.getPersistedProperty<unknown>(key);
  return typeof value === 'number' ? value : 0;
}

// The session a request names in `X-Session-Id`: the one the SDK holds, read from its storage and nothing written, so
// that a request does not keep a session alive (every 30 seconds one goes out while Location Sharing runs in the
// background). Null once the session is past one of the SDK's limits: the next event starts a new one, and until
// then a request names none. Null too until the client is ready (pull request 1045's review): the SDK fills its
// memory from storage first and only then clears the last run's session (posthog-react-native 4.87.3 does not keep a
// session across restarts unless asked to), and `getPersistedProperty` does not wait for that as `getSessionId()`
// does, so a read in between would name the last run's session.
function sessionForRequest(now = Date.now()): string | null {
  if (!sending || client === null || readyClient !== client) {
    return null;
  }
  try {
    const id = uuidOrNull(client.getPersistedProperty<unknown>(PostHogPersistedProperty.SessionId));
    const last = storedTime(client, PostHogPersistedProperty.SessionLastTimestamp);
    const started = storedTime(client, PostHogPersistedProperty.SessionStartTimestamp);
    return id === null || now - last > SESSION_IDLE_MS || now - started > SESSION_MAX_MS ? null : id;
  } catch {
    return null;
  }
}

function common(): CommonProperties {
  const { release_tag, release_commit, runtime_version, app_version, platform, ota_update_id } = buildTags();
  const session = sessionId();
  return {
    source: 'app',
    app_version,
    release_tag,
    release_commit,
    runtime_version,
    platform,
    ota_update_id,
    schema_version: SCHEMA_VERSION,
    ...(session === null ? {} : { session_id: session }),
    ...(screen === null ? {} : { screen }),
    // On every event sent while the Tour's Practice is on, whatever the event: `track` is the only way out.
    ...(released('tour') && practiceOn() ? { practice: true as const } : {}),
  };
}

// The only rule for the gates' values (P08 ticket 22): a gate releases what it holds only while it is on, usage data
// is being sent, and the phone's copy of the account's consent holds the version of the documents that name the value,
// or a later one. Since the app's own `CONSENT_VERSION` is 3, that is every User events are sent for: a copy that holds
// version 2 sends nothing at all (`usageChosen` asks for the current version) until the account agrees again.
export function released(gate: Gate): boolean {
  return (
    POLICY[gate] && sending && client !== null && agreedVersion !== null && agreedVersion >= POLICY_CONSENT.version
  );
}

// What a request to the main server carries of the usage data (P08 ticket 19): the session, while there is one, and
// the Release the JavaScript came from, when the build has one. The main server puts them on the events the request
// sends. Both are null while nothing is sent: a request of a User who did not choose usage data carries what it
// carried before ticket 19.
export function requestTies(): { sessionId: string | null; release: string | null } {
  if (!sending || client === null) {
    return { sessionId: null, release: null };
  }
  try {
    const { release_tag } = buildTags();
    return { sessionId: sessionForRequest(), release: release_tag === 'none' ? null : release_tag };
  } catch {
    return { sessionId: null, release: null };
  }
}

// Whether events are sent now: a User identified who chose usage data.
export function sendingNow(): boolean {
  return sending && client !== null;
}

// Sends an event of the registry with exactly its properties, and those every event carries. Nothing while sending
// is not allowed.
export function track<Name extends EventName>(name: Name, ...properties: PropertiesOf<Name>): void {
  if (!sending || client === null) {
    return;
  }
  client.capture(name, { ...properties[0], ...common() });
}

// At each change of screen, from the root layout: expo-router's pattern, "/room/[questId]", is sent as "/room/:id".
export function noteScreen(pattern: string): void {
  const route = scrubbedRoute(pattern);
  screen = route;
  track('screen_viewed', { route });
  firstScreenShown();
}

// How long the app took to start (P08 ticket 21): from the start of its JavaScript, which React Native keeps as
// `__BUNDLE_START_TIME__` on the clock of `performance.now()`, to its first screen. Measured once for each start of the
// app, and sent once, when sending starts or at the first screen, whichever is later. Only while `POLICY.performance`
// is on.
const BUNDLE_START = '__BUNDLE_START_TIME__';
let startMs: number | null = null;
let startSent = false;

function firstScreenShown(): void {
  startMs ??= sinceBundleStart();
  sendStart();
}

function sinceBundleStart(): number {
  const began: unknown = Reflect.get(globalThis, BUNDLE_START);
  return typeof began === 'number' ? Math.max(0, Math.round(performance.now() - began)) : -1;
}

function sendStart(): void {
  if (startSent || startMs === null || !released('performance')) {
    return;
  }
  startSent = true;
  if (startMs >= 0) {
    track('app_start_measured', { ms: startMs });
  }
}

// The app coming back to the foreground is an `app_opened`. At a move to the background what is queued is sent, since
// the app may not run again before it is closed (P08 ticket 19).
function watchAppState(): void {
  if (watching) {
    return;
  }
  watching = true;
  appState = AppState.currentState;
  AppState.addEventListener('change', (next) => {
    const before = appState;
    appState = next;
    if (next === 'active' && (before === 'background' || before === 'inactive')) {
      track('app_opened');
    }
    if (next === 'background' && sending && client !== null) {
      void client.flush().catch(() => {
        // A flush that fails keeps the queue for the next one.
      });
    }
  });
}

// What the client still holds unsent is dropped. In 4.87.3 neither `optOut()` nor `reset()` empties the queue
// (`reset` keeps `PostHogPersistedProperty.Queue` on purpose), so the layer empties it itself.
function dropQueue(held: PostHog): void {
  held.setPersistedProperty(PostHogPersistedProperty.Queue, null);
}

function startSending(token: string, id: string): void {
  if (client === null) {
    const made = new PostHog(token, usageOptions());
    client = made;
    // What an earlier run left in its storage, an id and an opt-in, is not this run's: a User whose Session ended
    // while the app was closed is forgotten here. The queue stays, under the ids it was captured with.
    made.reset();
    // `ready()` resolves once the SDK has read its storage and started itself (4.87.3: `_initPromise`; marked
    // internal there, so to be read again when the SDK is upgraded). A client that never gets ready names no session.
    void made.ready().then(
      () => {
        readyClient = made;
      },
      () => {
        // PostHog's own failures stay inside it.
      },
    );
  } else if (identifiedAs !== null && identifiedAs !== id) {
    // The client still holds another User, kept while the switch was off.
    client.reset();
  }
  watchAppState();
  changes += 1;
  void client.optIn();
  client.identify(id);
  identifiedAs = id;
  sending = true;
  track('app_opened');
  sendStart();
}

// The switch off: nothing new is captured, and nothing captured before is sent. The User stays identified on the
// client, and is identified again when it is turned on.
function stopSending(held: PostHog): void {
  sending = false;
  changes += 1;
  const off = changes;
  dropQueue(held);
  void held
    .optOut()
    .then(() => {
      // Before the client has read its storage, the queue it reads is dropped once the opt-out holds.
      if (changes === off) {
        dropQueue(held);
      }
    })
    .catch(() => {
      // PostHog's own failures stay inside it.
    });
}

// Brings the client in line with the User and the consent.
function follow(): void {
  const token = projectToken();
  if (token === '') {
    return;
  }
  const id = userId;
  const may = id !== null && (pressed === null ? allowed : pressed.chosen);
  if (may && sending && identifiedAs !== id) {
    // Another User without a sign-out between: the first one is forgotten before the second is identified.
    forgetClientUser();
  }
  if (may && !sending) {
    startSending(token, id);
  } else if (!may && sending && client !== null) {
    stopSending(client);
  }
}

// What was sent for the User is flushed, then the client is reset, which in 4.87.3 clears its persisted ids and its
// opt-in (back to `defaultOptIn: false`) and keeps the queue, so the flush started before it still sends those events
// under the User's own id. Reset also while the switch is off, so that the next User is not merged with this one.
function forgetClientUser(): void {
  identifiedAs = null;
  if (client === null) {
    return;
  }
  if (sending) {
    sending = false;
    changes += 1;
    void client.flush().catch(() => {
      // A flush that fails keeps the queue for the next one.
    });
  }
  client.reset();
}

// Whether the phone's copy of the account's consent allows usage data: it holds the current version with usage
// chosen. Called where that copy is read or written, with the version of the documents the copy holds, which decides
// what the gates release (`released`); with no version, none of them.
export function allowUsage(chosen: boolean, version: number | null = null): void {
  allowed = chosen;
  agreedVersion = version;
  follow();
}

// At once when 내 정보's switch is pressed: the pressed position holds until the returned function is called, when the
// switch's request was answered (and its answer kept) or failed. A later press replaces the hold, and an earlier
// press's release then changes nothing.
export function holdUsage(chosen: boolean): () => void {
  const hold = { chosen };
  pressed = hold;
  follow();
  return () => {
    if (pressed === hold) {
      pressed = null;
      follow();
    }
  };
}

// At a sign-in and at a start with a kept Session. PostHog's `identify` gets the User id and no person properties.
export function identifyUsageUser(id: string): void {
  userId = id;
  follow();
}

// At a sign-out and at a Session's end. Nothing is sent until the next User is identified and allowed.
export function forgetUsageUser(): void {
  userId = null;
  // The next User's consent comes with their sign-in.
  allowed = false;
  agreedVersion = null;
  pressed = null;
  forgetClientUser();
}
