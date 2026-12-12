/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PostHog, type PostHogOptions } from 'posthog-node';
import { partOfMaking, type RequestTies, tiesFor } from '../common/request-context.js';
import { Settings } from '../common/settings.js';
import { type StoredConsent, usageMayBeSent } from '../users/consent.js';
import { UsersService } from '../users/users.service.js';
import { type JoinPolicy } from '../generated/prisma/client.js';
import {
  type FriendshipHow,
  type Gate,
  POLICY,
  type QuestChange,
  released,
  releasedProperties,
  type UsageEvent,
  type UsageEvents,
  type UsageValue,
  visibilityOf,
} from './usage-events.js';

// How many Users' first sign-in times the service keeps (`accountMadeAt`): past it the one kept longest goes.
export const ACCOUNTS_KEPT = 10_000;

// PostHog Cloud US, a constant rather than a setting (P08 spec: Settings).
export const POSTHOG_HOST = 'https://us.i.posthog.com';
// Without a limit of its own, posthog-node waits 10 seconds for an answer.
export const POSTHOG_TIMEOUT_MS = 5000;
// How long the application's close waits for the events still being sent.
export const SHUTDOWN_TIMEOUT_MS = 3000;

// One event as the service hands it to PostHog.
export interface UsageMessage {
  distinctId: string;
  event: UsageEvent;
  properties: Record<string, UsageValue>;
}

// What the service needs of PostHog's client. The tests give a stand-in in its place (test/usage.ts).
export interface UsageClient {
  // Resolves once the event is sent or dropped; a failure arrives through `onError` or as a rejection.
  capture(message: UsageMessage): Promise<void>;
  // Sends what is still pending, waiting at most `timeoutMs`.
  shutdown(timeoutMs: number): Promise<void>;
}

// Makes the client for the token; `onError` hears each failure of a send.
export type UsageClientFactory = (token: string, onError: (error: unknown) => void) => UsageClient;

// Injection token of the factory. The tests replace it with a stand-in.
export const USAGE_CLIENT_FACTORY = 'USAGE_CLIENT_FACTORY';

// posthog-node 6.0.6, the only place that imports it. Each event is its own request (`captureImmediate`), tried once
// and given 5 seconds, so that a failure or a timeout drops that event and is told once through 'error'. GeoIP is off
// and no person property is ever set. `fetch` is for the adapter's own test only.
export function posthogClient(
  token: string,
  onError: (error: unknown) => void,
  fetch?: PostHogOptions['fetch'],
): UsageClient {
  const client = new PostHog(token, {
    host: POSTHOG_HOST,
    disableGeoip: true,
    requestTimeout: POSTHOG_TIMEOUT_MS,
    captureMaxRetries: 0,
    ...(fetch === undefined ? {} : { fetch }),
  });
  // With a listener, posthog-node prints nothing of its own about a lost event.
  client.on('error', onError);
  return {
    capture: async (message) => {
      await client.captureImmediate(message);
    },
    shutdown: async (timeoutMs) => {
      await client.shutdown(timeoutMs);
    },
  };
}

// The error's type, and its cause's, never their messages, which could quote a request.
function typeOf(error: unknown): string {
  const name = error instanceof Error ? error.name : typeof error;
  const cause: unknown = error instanceof Error ? error.cause : undefined;
  return cause instanceof Error ? `${name} (${cause.name})` : name;
}

// Sends the main server's usage events to PostHog (README.md: Usage data), only for a User whose account chose usage
// data, and never fails the request that called it. No line it logs holds the token or an error's own text.
@Injectable()
export class UsageService implements OnApplicationShutdown {
  private readonly logger = new Logger(UsageService.name);
  private readonly client: UsageClient | null;
  // When each User first signed in, kept in this process once read (P08 ticket 22): a first sign-in never changes, and
  // no index serves its read, so it is read once for a User and not for each event. A Map keeps the order its keys
  // were added in, so the first key is the one kept longest.
  private readonly madeAt = new Map<string, Date>();

  constructor(
    @Inject(USAGE_CLIENT_FACTORY) clients: UsageClientFactory,
    settings: ConfigService<Settings, true>,
    private readonly users: UsersService,
  ) {
    const token = settings.get('POSTHOG_PROJECT_TOKEN', { infer: true });
    this.client =
      token === ''
        ? null
        : clients(token, (error) => {
            this.failed(error);
          });
  }

  // Call once the work is committed, outside any transaction. It returns at once: the consent's read and the send
  // happen after, and the caller's answer waits for neither.
  // `ids`: a random id the event carries beside its properties, a push's own (P08 ticket 21).
  sent<E extends UsageEvent>(userId: string, event: E, properties: UsageEvents[E], ids: EventIds = {}): void {
    if (this.client !== null) {
      void this.send(this.client, userId, event, () => Promise.resolve(properties), tiesFor(userId), ids);
    }
  }

  // As `sent`, with properties read from the database only once the account is known to allow the event, as the counts
  // of a 파티's members. A failed read drops the event with a warning.
  // An event sent while a request is handled carries the request's ties, if the event is the signed-in User's own:
  // the app's `context_id` (P08 ticket 18), its `session_id` and `app_release` (ticket 19), each when the app named
  // one. Another User's event sent during it, and one of the minute's check, carry none.
  sentReading<E extends UsageEvent>(userId: string, event: E, read: () => Promise<UsageEvents[E]>): void {
    if (this.client !== null) {
      void this.send(this.client, userId, event, read, tiesFor(userId), {});
    }
  }

  // Of these Users, those a gate releases its values for now (`released`), in one read of their consents: for a value
  // made before its event is sent, as the random id a push carries. None when no usage data is sent at all, and none
  // when the read fails: the caller goes on without the value.
  async releasedFor(gate: Gate, userIds: readonly string[]): Promise<Set<string>> {
    if (this.client === null || !POLICY[gate] || userIds.length === 0) {
      return new Set();
    }
    try {
      const consents = await this.users.storedConsents(userIds);
      return new Set(userIds.filter((userId) => released(gate, consents.get(userId) ?? NO_CONSENT)));
    } catch (error) {
      this.logger.warn(
        `The consents of ${userIds.length} Users could not be read for a usage value (${typeOf(error)})`,
      );
      return new Set();
    }
  }

  async onApplicationShutdown(): Promise<void> {
    try {
      await this.client?.shutdown(SHUTDOWN_TIMEOUT_MS);
    } catch (error) {
      this.logger.warn(`The usage events still pending were not sent to PostHog at shutdown: ${typeOf(error)}`);
    }
  }

  // The account is read for each event, with no copy kept, so that the switch in 내 정보 holds from the next one.
  private async send<E extends UsageEvent>(
    client: UsageClient,
    userId: string,
    event: E,
    read: () => Promise<UsageEvents[E]>,
    ties: RequestTies | undefined,
    ids: EventIds,
  ): Promise<void> {
    let consent: StoredConsent;
    try {
      consent = await this.users.storedConsent(userId);
    } catch (error) {
      this.logger.warn(
        `The usage event ${event} of User ${userId} was dropped: its consent could not be read (${typeOf(error)})`,
      );
      return;
    }
    if (!usageMayBeSent(consent)) {
      return;
    }
    let properties: UsageEvents[E];
    try {
      properties = await read();
    } catch (error) {
      this.logger.warn(
        `The usage event ${event} of User ${userId} was dropped: its properties could not be read (${typeOf(error)})`,
      );
      return;
    }
    // The one place the gates and the account's consent version are applied (`releasedProperties`): an event a gate
    // holds for this User is dropped, and a property a gate holds is left out, whatever the caller built.
    const own = releasedProperties(
      event,
      { ...properties, ...tied(ties), ...(ids.pushId === undefined ? {} : { push_id: ids.pushId }) },
      consent,
    );
    if (own === null) {
      return;
    }
    const age = released('accountAge', consent) ? await this.accountAge(userId) : {};
    try {
      await client.capture({ distinctId: userId, event, properties: { ...own, source: 'server', ...age } });
    } catch (error) {
      this.failed(error);
    }
  }

  // `account_age_days`, the whole days since the event's own User first signed in: read only for a User the gate
  // releases it for, so that nothing is read for a value that is not sent, and once for a User in this process
  // (`madeAt`). Left out for a User with no sign-in, which is not kept, and when the read fails: the event is sent
  // without it.
  private async accountAge(userId: string): Promise<{ account_age_days?: number }> {
    try {
      const madeAt = this.madeAt.get(userId) ?? (await this.readMadeAt(userId));
      return madeAt === null ? {} : { account_age_days: wholeDaysSince(madeAt, Date.now()) };
    } catch {
      return {};
    }
  }

  private async readMadeAt(userId: string): Promise<Date | null> {
    const madeAt = await this.users.accountMadeAt(userId);
    if (madeAt !== null) {
      if (this.madeAt.size >= ACCOUNTS_KEPT) {
        const longest = this.madeAt.keys().next();
        if (longest.done !== true) {
          this.madeAt.delete(longest.value);
        }
      }
      this.madeAt.set(userId, madeAt);
    }
    return madeAt;
  }

  private failed(error: unknown): void {
    this.logger.warn(`A usage event was not sent to PostHog: ${typeOf(error)}`);
  }
}

// A random id an event carries beside its registry properties, which hold none: the id of a push.
export interface EventIds {
  pushId?: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

// A Quest changed by the User, for the User (P08 ticket 21): nothing while the policy does not name it. `holders`: the
// Quest's Holders before the change, the User among them. `madeAt`: when the Quest was made, for the hours to a mark of
// done, a leaving or an ending; left out for the other changes.
export function questChanged(
  usage: Pick<UsageService, 'sent'>,
  userId: string,
  change: QuestChange,
  { holders, madeAt, now }: { holders: number; madeAt?: Date | null; now?: Date },
): void {
  // A gate that is off for everyone ends it here; the service applies the gates again with the User's consent.
  if (!POLICY.questLifecycle || (change === 'removed' && !POLICY.questMembers)) {
    return;
  }
  // The settings and the steps the app fills in while it makes a Quest are part of the making, not a change after it.
  if ((change === 'settings' || change === 'step_added') && partOfMaking(userId)) {
    return;
  }
  const hours =
    madeAt === undefined || madeAt === null
      ? {}
      : { hours_since_made: Math.max(0, Math.floor(((now ?? new Date()).getTime() - madeAt.getTime()) / HOUR_MS)) };
  usage.sent(userId, 'quest_changed', { change, party: holders > 1, ...hours });
}

// The whole days from `since` to `now`, never below 0.
export function wholeDaysSince(since: Date, now: number): number {
  return Math.max(0, Math.floor((now - since.getTime()) / DAY_MS));
}

// The request's ties as an event carries them. `request_id` is left out again for a User its gate does not release
// it for (`releasedProperties`).
function tied(ties: RequestTies | undefined): Record<string, string> {
  if (ties === undefined) {
    return {};
  }
  return {
    ...(ties.contextId === undefined ? {} : { context_id: ties.contextId }),
    ...(ties.sessionId === undefined ? {} : { session_id: ties.sessionId }),
    ...(ties.appRelease === undefined ? {} : { app_release: ties.appRelease }),
    request_id: ties.requestId,
  };
}

// An account that agreed to nothing, for a User whose row was not found.
const NO_CONSENT: StoredConsent = { consentVersion: null, usageConsent: null };

// What a 파티 made was made with: the Friends the same request invited, and whether it is a Global Event's.
export interface PartyMaking {
  invitedCount: number;
  globalEvent: boolean;
}

// A 파티 made, with the stored Quest's visibility, for a Quest as its maker reads it or a Plan's answer holding one.
// Answers what it was given, so that a caller returns it as it is.
export function partyMade<T extends { joinPolicy: JoinPolicy } | { quest: { joinPolicy: JoinPolicy } }>(
  usage: UsageService,
  userId: string,
  made: T,
  { invitedCount, globalEvent }: PartyMaking,
): T {
  const { joinPolicy } = 'quest' in made ? made.quest : made;
  usage.sent(userId, 'party_creation_completed', {
    visibility: visibilityOf(joinPolicy),
    invited_count: invitedCount,
    global_event: globalEvent,
  });
  return made;
}

// A friendship stored: one event for each of the two Users, with whether the two hold one Quest, read once for both.
export function friendsMade(
  usage: UsageService,
  { userAId, userBId }: FriendPair,
  how: FriendshipHow,
  samePartyOf: () => Promise<boolean>,
): void {
  let read: Promise<boolean> | null = null;
  const sameParty = async (): Promise<UsageEvents['friendship_creation_completed']> => {
    read ??= samePartyOf();
    return { how, same_party: await read };
  };
  usage.sentReading(userAId, 'friendship_creation_completed', sameParty);
  usage.sentReading(userBId, 'friendship_creation_completed', sameParty);
}

export interface FriendPair {
  userAId: string;
  userBId: string;
}
