/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-23  Opus 5.5   prompted by TaeHyun79
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import 'server-only';

import type { Setting, SettingChange } from '@/global-settings';

export type GlobalEventState = 'draft' | 'published' | 'cancelled' | 'discarded';

// What publishing a Draft still needs.
export type Missing = 'startsAt' | 'position';

// The body of an answer that is not 2xx. `message` is a list for a 400.
export interface Refusal {
  code?: string;
  message?: string | string[];
  state?: GlobalEventState;
  version?: number;
  missing?: Missing[];
}

export class MainServerError extends Error {
  constructor(
    readonly status: number,
    readonly refusal: Refusal = {},
  ) {
    super(`The main server answered ${status}.`);
  }
}

export interface Administrator {
  id: string;
  email: string;
  signedIn: boolean;
}

export type PublicationRoute = 'administrator' | 'rule' | 'judgement';

export interface ListedGlobalEvent {
  id: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  place: string | null;
  latitude: number | null;
  longitude: number | null;
  state: GlobalEventState;
  version: number;
  source: string | null;
  postKey: string | null;
  sourceUrl: string | null;
  publicationRoute: PublicationRoute | null;
  needsAdministrator: boolean;
  missing: Missing[];
}

// A session as the AI read it. The times are as it wrote them, which the checks may have failed to read. `name` of a
// check is the main server's to choose. `globalEventId` is the event it belongs to, not proof that it was published.
export interface JudgedSession {
  start: string | null;
  end: string | null;
  place: string | null;
  overPeriod: boolean;
  lines: { start: string[]; end: string[]; place: string[] };
  placeId: string | null;
  checks: { name: string; passed: boolean }[];
  passed: boolean;
  globalEventId: string | null;
}

// The one Judgement of an event's post. `outcome` is empty while a try runs, and `sessions` empty when no answer came.
export interface Judgement {
  outcome: 'judged' | 'no_event' | 'failed' | null;
  failure: string | null;
  attempts: number;
  isEvent: boolean | null;
  sessions: JudgedSession[];
  modelId: string | null;
  judgedAt: string | null;
}

export interface GlobalEvent extends ListedGlobalEvent {
  description: string;
  judgement: Judgement | null;
}

// A post the publication step failed on or has not finished with, or whose Judgement could not be made.
export interface UnsettledPost {
  source: string;
  key: string;
  address: string;
  stepFinished: boolean;
  stepFailure: string | null;
  stepFailedAt: string | null;
  judgementFailure: string | null;
  judgementAttempts: number;
  // Its events that are still Drafts.
  drafts: { id: string; title: string }[];
}

// Why a session waits for an Administrator.
export type SessionHold =
  'link_not_one_to_one' | 'several_matches' | 'ai_unsure' | 'ai_failed' | 'candidates_changed' | 'place_unchecked';

export interface QueueCandidate {
  id: string;
  title: string;
  startsAt: string | null;
  place: string | null;
  state: GlobalEventState;
}

// A session the same-event step could not decide, with its Draft and its candidates as they now are. `reason` is what the
// AI said of it.
export interface QueuedSession {
  sessionId: string;
  number: number;
  heldFor: SessionHold;
  reason: string | null;
  source: string;
  key: string;
  address: string;
  draft: {
    id: string;
    version: number;
    title: string;
    startsAt: string | null;
    place: string | null;
    missing: Missing[];
  };
  candidates: QueueCandidate[];
}

export type SessionAttachment = 'own' | 'rule' | 'ai' | 'administrator';

// A session linked to an event, from any Source Post.
export interface LinkedSession {
  sessionId: string;
  number: number;
  source: string;
  key: string;
  address: string;
  attachedBy: SessionAttachment;
  reason: string | null;
  detachable: boolean;
}

// The fields an edit sends. Times carry their offset; null clears an optional field.
export interface GlobalEventChange {
  title: string;
  description: string;
  startsAt: string | null;
  endsAt: string | null;
  place: string | null;
  latitude: number | null;
  longitude: number | null;
}

export type PlaceOrigin = 'campus_map' | 'openstreetmap' | 'national_map';

export interface Place {
  id: string;
  number: string | null;
  name: string;
  latitude: number;
  longitude: number;
  // Where the seed took the Place from, and its outlines as stored: each a closed ring.
  origin: PlaceOrigin;
  outlines: { latitude: number; longitude: number }[][];
}

// A User as an Administrator reads them. Before onboarding, `name` and `department` are empty.
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  department: string;
  friendId: string;
  onboarded: boolean;
  friendCount: number;
}

export interface AdminFriend {
  id: string;
  name: string;
  email: string;
  department: string;
  friendId: string;
  // When the friendship started.
  since: string;
}

async function refusalOf(response: Response): Promise<Refusal> {
  try {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the main server answers in the documented shape
    return (await response.json()) as Refusal;
  } catch {
    return {};
  }
}

export interface CollectionStatus {
  source: string;
  lastSucceededAt: string | null;
  lastFailedAt: string | null;
  lastFailureReason: string | null;
  lastSkippedPosts: number | null;
}

async function request<T>(
  method: string,
  path: string,
  token?: string,
  body?: unknown,
  idempotencyKey?: string,
): Promise<T> {
  const address = process.env.MAIN_SERVER_URL;
  if (address === undefined || address === '') {
    throw new Error('MAIN_SERVER_URL is not set.');
  }
  const headers = new Headers();
  if (token !== undefined) {
    headers.set('authorization', `Bearer ${token}`);
  }
  if (body !== undefined) {
    headers.set('content-type', 'application/json');
  }
  if (idempotencyKey !== undefined) {
    headers.set('idempotency-key', idempotencyKey);
  }
  const response = await fetch(new URL(path, address), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new MainServerError(response.status, await refusalOf(response));
  }
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the main server answers in the documented shape
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const eventPath = (id: string): string => `/admin/global-events/${encodeURIComponent(id)}`;

// Every call the site makes to the main server goes through here. Page tests replace it with a fake.
export const mainServer = {
  signIn: (idToken: string): Promise<{ accessToken: string }> =>
    request('POST', '/admin/auth/google', undefined, { idToken }),
  signOut: (token: string): Promise<void> => request('POST', '/admin/auth/sign-out', token),
  listAdministrators: (token: string): Promise<Administrator[]> => request('GET', '/admin/administrators', token),
  registerAdministrator: (token: string, email: string): Promise<Administrator> =>
    request('POST', '/admin/administrators', token, { email }),
  removeAdministrator: (token: string, id: string): Promise<void> =>
    request('DELETE', `/admin/administrators/${encodeURIComponent(id)}`, token),
  listGlobalEvents: (token: string, state: 'draft' | 'published'): Promise<ListedGlobalEvent[]> =>
    request('GET', `/admin/global-events?state=${state}`, token),
  listUnsettledPosts: (token: string): Promise<UnsettledPost[]> =>
    request('GET', '/admin/global-events/unsettled-posts', token),
  // The same key on a retry gets the event the first attempt created.
  createGlobalEvent: (token: string, idempotencyKey: string, change: GlobalEventChange): Promise<GlobalEvent> =>
    request('POST', '/admin/global-events', token, change, idempotencyKey),
  readGlobalEvent: (token: string, id: string): Promise<GlobalEvent> => request('GET', eventPath(id), token),
  editGlobalEvent: (token: string, id: string, version: number, change: GlobalEventChange): Promise<GlobalEvent> =>
    request('PATCH', eventPath(id), token, { version, ...change }),
  changeGlobalEventState: (
    token: string,
    id: string,
    change: 'publish' | 'discard' | 'cancel',
    version: number,
  ): Promise<GlobalEvent> => request('POST', `${eventPath(id)}/${change}`, token, { version }),
  acknowledgeGlobalEvent: (token: string, id: string): Promise<void> =>
    request('POST', `${eventPath(id)}/acknowledge`, token),
  listLinkedSessions: (token: string, id: string): Promise<LinkedSession[]> =>
    request('GET', `${eventPath(id)}/sessions`, token),
  detachSession: (token: string, sessionId: string): Promise<void> =>
    request('POST', `/admin/global-events/sessions/${encodeURIComponent(sessionId)}/detach`, token),
  listSameEventQueue: (token: string): Promise<QueuedSession[]> => request('GET', '/admin/global-events/queue', token),
  attachQueuedSession: (token: string, sessionId: string, version: number, globalEventId: string): Promise<void> =>
    request('POST', `/admin/global-events/queue/${encodeURIComponent(sessionId)}/attach`, token, {
      version,
      globalEventId,
    }),
  publishQueuedSession: (token: string, sessionId: string, version: number): Promise<void> =>
    request('POST', `/admin/global-events/queue/${encodeURIComponent(sessionId)}/publish`, token, { version }),
  listPlaces: (token: string): Promise<Place[]> => request('GET', '/admin/places', token),
  listUsers: (token: string): Promise<AdminUser[]> => request('GET', '/admin/users', token),
  listFriendsOf: (token: string, id: string): Promise<AdminFriend[]> =>
    request('GET', `/admin/users/${encodeURIComponent(id)}/friends`, token),
  befriend: (token: string, userAId: string, userBId: string): Promise<void> =>
    request('POST', '/admin/friendships', token, { userAId, userBId }),
  endFriendship: (token: string, userAId: string, userBId: string): Promise<void> =>
    request('DELETE', `/admin/friendships/${encodeURIComponent(userAId)}/${encodeURIComponent(userBId)}`, token),
  listCollectionStatuses: (token: string): Promise<CollectionStatus[]> =>
    request('GET', '/admin/collection-statuses', token),
  listSettings: (token: string): Promise<Setting[]> => request('GET', '/admin/settings', token),
  listSettingChanges: (token: string): Promise<SettingChange[]> => request('GET', '/admin/settings/history', token),
  // A refused value gets 400 with the reason as its message.
  saveSetting: (token: string, name: string, value: string): Promise<{ appliesAt: string }> =>
    request('PUT', `/admin/settings/${encodeURIComponent(name)}`, token, { value }),
  // One test line at the level in the main server's log; a level other than info, warn and error gets 400.
  writeTestLine: (token: string, level: string): Promise<void> => request('POST', '/admin/log-test', token, { level }),
};

export type MainServer = typeof mainServer;
