/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Logger } from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { type Settings } from '../src/common/settings.js';
import { POLICY } from '../src/usage/usage-events.js';
import { ACCOUNTS_KEPT, UsageService, wholeDaysSince } from '../src/usage/usage.service.js';
import { type StoredConsent } from '../src/users/consent.js';
import { type UsersService } from '../src/users/users.service.js';
import { AGREED, AGREED_BEFORE } from './gates.js';
import { PostHogStub, POSTHOG_TOKEN } from './usage.js';

// `account_age_days` (P08 ticket 19): the whole days since the event's own User first signed in, on every event of
// the main server while `POLICY.accountAge` is on, for a User who agreed to the documents that name it, and neither
// sent nor read otherwise. The first sign-in is read once for a User and kept (P08 ticket 22). UsageService with a
// stand-in client and a stand-in account.

const USER = '3f2c1b7e-0000-4000-8000-000000000001';
const NOW = Date.parse('2026-12-06T03:00:00Z');

// The account as the service reads it: its consent, and when its first sign-in was, one answer for each read (the
// last one again after that).
function usersMadeAt(
  consent: StoredConsent,
  ...madeAt: (Date | null | Error)[]
): UsersService & { ageReads: string[] } {
  const ageReads: string[] = [];
  const users = {
    ageReads,
    storedConsent: (): Promise<StoredConsent> => Promise.resolve(consent),
    accountMadeAt: (id: string): Promise<Date | null> => {
      ageReads.push(id);
      const answer = madeAt.length > 1 ? madeAt.shift() : madeAt[0];
      return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer ?? null);
    },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the two methods the service calls
  return users as unknown as UsersService & { ageReads: string[] };
}

let posthog: PostHogStub;
let warned: string[];

function serviceFor(users: UsersService): UsageService {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the service calls
  const settings = { get: () => POSTHOG_TOKEN } as unknown as ConfigService<Settings, true>;
  return new UsageService(posthog.clients, settings, users);
}

// Lets the service's reads and send, which the caller does not wait for, run: a few turns of the microtask queue.
async function drained(turns = 10): Promise<void> {
  if (turns > 0) {
    await Promise.resolve();
    await drained(turns - 1);
  }
}

// Waits until this many events reached the stand-in.
async function sentCount(count: number): Promise<void> {
  await vi.waitFor(() => {
    expect(posthog.events).toHaveLength(count);
  });
}

function sentProperties(): Record<string, unknown>[] {
  return posthog.events.map(({ properties }) => properties);
}

beforeEach(() => {
  posthog = new PostHogStub();
  warned = [];
  vi.spyOn(Logger.prototype, 'warn').mockImplementation((line: unknown) => {
    warned.push(String(line));
  });
  vi.spyOn(Date, 'now').mockReturnValue(NOW);
});

afterEach(() => {
  POLICY.accountAge = false;
  vi.restoreAllMocks();
});

describe("UsageService and the account's age", () => {
  it('while the gate is off → not sent, and the first sign-in is not read', async () => {
    const users = usersMadeAt(AGREED, new Date('2026-11-01T00:00:00Z'));

    serviceFor(users).sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    expect(sentProperties()).toEqual([{ answer: 'approved', minutes: 3, source: 'server' }]);
    expect(users.ageReads).toEqual([]);
  });

  it("with the gate on, for a User who agreed to the documents that name it → the whole days since the event's own User first signed in", async () => {
    POLICY.accountAge = true;
    const users = usersMadeAt(AGREED, new Date('2026-12-03T04:00:00Z'));

    serviceFor(users).sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    // Two days and 23 hours.
    expect(sentProperties()).toEqual([{ answer: 'approved', minutes: 3, source: 'server', account_age_days: 2 }]);
    expect(users.ageReads).toEqual([USER]);
  });

  it('with the gate on, for a User who agreed to the documents before them → not sent, and the first sign-in is not read', async () => {
    POLICY.accountAge = true;
    const users = usersMadeAt(AGREED_BEFORE, new Date('2026-12-03T04:00:00Z'));

    serviceFor(users).sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    for (const properties of sentProperties()) {
      expect(properties).not.toHaveProperty('account_age_days');
    }
    expect(users.ageReads).toEqual([]);
  });

  it.each([
    ['a User who never signed in', null],
    ['a first sign-in that cannot be read', new Error('The database is away')],
  ])('%s → the event is sent without it, and nothing is logged', async (_case, madeAt) => {
    POLICY.accountAge = true;

    serviceFor(usersMadeAt(AGREED, madeAt)).sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(sentProperties()).toEqual([{ source: 'server' }]);
    expect(warned).toEqual([]);
  });
});

describe("The first sign-in, kept once read (pull request 1045's review)", () => {
  beforeEach(() => {
    POLICY.accountAge = true;
  });

  it('is read once for a User, whatever the number of events, and the age follows the clock', async () => {
    const users = usersMadeAt(AGREED, new Date('2026-12-03T04:00:00Z'));
    const service = serviceFor(users);

    service.sent(USER, 'assistant_reply_completed', {});
    await drained();
    service.sent(USER, 'assistant_reply_completed', {});
    await drained();
    vi.spyOn(Date, 'now').mockReturnValue(NOW + 24 * 60 * 60 * 1000);
    service.sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(users.ageReads).toEqual([USER]);
    expect(sentProperties().map(({ account_age_days: days }) => days)).toEqual([2, 2, 3]);
  });

  it.each([
    ['a User with no sign-in yet', null],
    ['a read that failed', new Error('The database is away')],
  ])('%s is not kept: the next event reads again', async (_case, first) => {
    const users = usersMadeAt(AGREED, first, new Date('2026-12-05T00:00:00Z'));
    const service = serviceFor(users);

    service.sent(USER, 'assistant_reply_completed', {});
    await drained();
    service.sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(users.ageReads).toEqual([USER, USER]);
    expect(sentProperties()).toEqual([{ source: 'server' }, { source: 'server', account_age_days: 1 }]);
  });
});

describe("The first sign-ins kept are bounded (pull request 1045's review)", () => {
  beforeEach(() => {
    POLICY.accountAge = true;
  });

  it(`keeps at most ${ACCOUNTS_KEPT} Users: one more drops the one kept longest, which is read again`, async () => {
    const users = usersMadeAt(AGREED, new Date('2026-12-03T04:00:00Z'));
    const service = serviceFor(users);
    const ids = Array.from({ length: ACCOUNTS_KEPT + 1 }, (_, index) => `user-${index}`);

    for (const id of ids) {
      service.sent(id, 'assistant_reply_completed', {});
    }
    await sentCount(ACCOUNTS_KEPT + 1);
    expect(users.ageReads).toHaveLength(ACCOUNTS_KEPT + 1);

    // The last one is still kept; the first one went when the last came.
    service.sent(`user-${ACCOUNTS_KEPT}`, 'assistant_reply_completed', {});
    service.sent('user-1', 'assistant_reply_completed', {});
    await sentCount(ACCOUNTS_KEPT + 3);
    expect(users.ageReads).toHaveLength(ACCOUNTS_KEPT + 1);

    service.sent('user-0', 'assistant_reply_completed', {});
    await sentCount(ACCOUNTS_KEPT + 4);
    expect(users.ageReads).toHaveLength(ACCOUNTS_KEPT + 2);
    expect(users.ageReads.at(-1)).toBe('user-0');
  });
});

describe('wholeDaysSince', () => {
  it.each([
    ['the same moment', '2026-12-06T00:00:00Z', 0],
    ['a second short of a day', '2026-12-06T23:59:59Z', 0],
    ['a day', '2026-12-07T00:00:00Z', 1],
    ['thirty days and an hour', '2027-01-05T01:00:00Z', 30],
    ["a clock behind the account's", '2026-12-05T00:00:00Z', 0],
  ])('%s → %s → %i', (_case, now, days) => {
    expect(wholeDaysSince(new Date('2026-12-06T00:00:00Z'), Date.parse(now))).toBe(days);
  });
});
