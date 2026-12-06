/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Logger } from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { type Settings } from '../src/common/settings.js';
import { POLICY } from '../src/usage/usage-events.js';
import { UsageService, wholeDaysSince } from '../src/usage/usage.service.js';
import { type UsersService } from '../src/users/users.service.js';
import { PostHogStub, POSTHOG_TOKEN } from './usage.js';

// `account_age_days` (P08 ticket 19): the whole days since the event's own User first signed in, on every event of
// the main server once `POLICY.accountAge` is on, and neither sent nor read before. UsageService with a stand-in
// client and a stand-in account.

const USER = '3f2c1b7e-0000-4000-8000-000000000001';
const NOW = Date.parse('2026-12-06T03:00:00Z');

// The account as the service reads it: its consent, and when its first sign-in was.
function usersMadeAt(madeAt: Date | null | Error): UsersService & { ageReads: string[] } {
  const ageReads: string[] = [];
  const users = {
    ageReads,
    usageMayBeSent: (): Promise<boolean> => Promise.resolve(true),
    accountMadeAt: (id: string): Promise<Date | null> => {
      ageReads.push(id);
      return madeAt instanceof Error ? Promise.reject(madeAt) : Promise.resolve(madeAt);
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
  it('while the policy does not name it → not sent, and the first sign-in is not read', async () => {
    const users = usersMadeAt(new Date('2026-11-01T00:00:00Z'));

    serviceFor(users).sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    expect(posthog.events.map(({ properties }) => properties)).toEqual([
      { answer: 'approved', minutes: 3, source: 'server' },
    ]);
    expect(users.ageReads).toEqual([]);
  });

  it("once it does → the whole days since the event's own User first signed in", async () => {
    POLICY.accountAge = true;
    const users = usersMadeAt(new Date('2026-12-03T04:00:00Z'));

    serviceFor(users).sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    // Two days and 23 hours.
    expect(posthog.events.map(({ properties }) => properties)).toEqual([
      { answer: 'approved', minutes: 3, source: 'server', account_age_days: 2 },
    ]);
    expect(users.ageReads).toEqual([USER]);
  });

  it.each([
    ['a User who never signed in', null],
    ['a first sign-in that cannot be read', new Error('The database is away')],
  ])('%s → the event is sent without it, and nothing is logged', async (_case, madeAt) => {
    POLICY.accountAge = true;

    serviceFor(usersMadeAt(madeAt)).sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(posthog.events.map(({ properties }) => properties)).toEqual([{ source: 'server' }]);
    expect(warned).toEqual([]);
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
