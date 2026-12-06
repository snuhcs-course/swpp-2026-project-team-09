/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Logger } from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { requestContext } from '../src/common/request-context.js';
import { type Settings } from '../src/common/settings.js';
import { type Gate, POLICY, POLICY_CONSENT_VERSION } from '../src/usage/usage-events.js';
import { UsageService } from '../src/usage/usage.service.js';
import { type StoredConsent, usageMayBeSent } from '../src/users/consent.js';
import { type UsersService } from '../src/users/users.service.js';
import { AGREED, AGREED_BEFORE, RUN } from './gates.js';
import { PostHogStub, POSTHOG_TOKEN } from './usage.js';

// UsageService applying the gates and the consent version (P08 ticket 22; the rule itself is
// `usage-gates.unit.test.ts`), with the gates as this pull request ships them: for an account that chose usage data
// under the documents that name the values, one that chose it under the documents before them, and one that chose no
// usage data. A stand-in client and a stand-in account.

const USER = '3f2c1b7e-0000-4000-8000-000000000001';
const REQUEST = 'c0ffee00-0000-4000-8000-000000000001';
const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const NOT_CHOSEN: StoredConsent = { consentVersion: POLICY_CONSENT_VERSION, usageConsent: false };
const NEVER_AGREED: StoredConsent = { consentVersion: null, usageConsent: null };

// The gates this pull request turns on.
const ON: Gate[] = [
  'requestId',
  'tokens',
  'toolNames',
  'runModel',
  'runSteps',
  'accountAge',
  'questLifecycle',
  'pushSent',
];

function turnOn(...gates: Gate[]): void {
  for (const gate of gates) {
    POLICY[gate] = true;
  }
}

afterEach(() => {
  for (const gate of ON) {
    POLICY[gate] = false;
  }
  vi.restoreAllMocks();
});

// The account as the service reads it.
function usersWith(consent: StoredConsent, others: Record<string, StoredConsent> = {}): UsersService {
  const users = {
    storedConsent: (id: string): Promise<StoredConsent> => Promise.resolve(others[id] ?? consent),
    storedConsents: (ids: readonly string[]): Promise<Map<string, StoredConsent>> =>
      Promise.resolve(new Map(ids.flatMap((id) => (id in others ? [[id, others[id] ?? consent] as const] : [])))),
    accountMadeAt: (): Promise<Date | null> => Promise.resolve(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)),
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the methods the service calls
  return users as unknown as UsersService;
}

function serviceFor(posthog: PostHogStub, users: UsersService, token = POSTHOG_TOKEN): UsageService {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the service calls
  const settings = { get: () => token } as unknown as ConfigService<Settings, true>;
  return new UsageService(posthog.clients, settings, users);
}

// Everything the gates hold, sent as a request of the User's own app would send it: a run, a Quest's change and a
// push sent.
async function sendAll(posthog: PostHogStub, consent: StoredConsent): Promise<Record<string, Record<string, unknown>>> {
  const service = serviceFor(posthog, usersWith(consent));
  const values = {
    reqId: REQUEST,
    userId: USER,
    startedAt: 0,
    contextId: CONTEXT,
    sessionId: SESSION,
    appRelease: RELEASE,
  };
  requestContext.run(values, () => {
    service.sent(USER, 'assistant_run_completed', RUN);
    service.sent(USER, 'quest_changed', { change: 'done', party: true, hours_since_made: 2 });
    service.sent(USER, 'quest_changed', { change: 'removed', party: true });
    service.sent(USER, 'push_sent', { kind: 'invitation', devices: 1, delivered: true }, { pushId: REQUEST });
  });
  await new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
  return Object.fromEntries(posthog.events.map(({ event, properties }) => [event, properties]));
}

describe('UsageService, with the gates as this pull request ships them', () => {
  let posthog: PostHogStub;

  beforeEach(() => {
    posthog = new PostHogStub();
    turnOn(...ON);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {
      // The warning of a value held is not this test's.
    });
  });

  it('usage chosen under consent version 3 → every named value is there, and neither value the policy does not name', async () => {
    const sent = await sendAll(posthog, AGREED);

    expect(sent.assistant_run_completed).toEqual({
      ...RUN,
      source: 'server',
      context_id: CONTEXT,
      session_id: SESSION,
      app_release: RELEASE,
      request_id: REQUEST,
      account_age_days: 3,
    });
    // The removal was held: the one change sent is the mark of done.
    expect(posthog.events.filter(({ event }) => event === 'quest_changed')).toHaveLength(1);
    expect(sent.quest_changed).toMatchObject({ change: 'done', party: true, hours_since_made: 2, request_id: REQUEST });
    expect(sent.push_sent).toMatchObject({
      kind: 'invitation',
      delivered: true,
      push_id: REQUEST,
      account_age_days: 3,
    });
    expect(sent.push_sent).not.toHaveProperty('devices');
  });
});

describe('UsageService, for the accounts the gates release nothing for', () => {
  let posthog: PostHogStub;

  beforeEach(() => {
    posthog = new PostHogStub();
    turnOn(...ON);
  });

  it('usage chosen under consent version 2 → exactly what the main line sends for it, and nothing of a gate', async () => {
    const sent = await sendAll(posthog, AGREED_BEFORE);

    // On the main line such an account is sent the run with the request's ties while the server's documents are
    // version 2, and nothing at all once the server publishes version 3 (`usageMayBeSent`): both hold here.
    const before = usageMayBeSent(AGREED_BEFORE)
      ? {
          assistant_run_completed: {
            user_messages: 2,
            total_ms: 1200,
            outcome: 'answered',
            source: 'server',
            context_id: CONTEXT,
            session_id: SESSION,
            app_release: RELEASE,
          },
        }
      : {};
    expect(sent).toEqual(before);
  });

  it.each([
    ['usage not chosen', NOT_CHOSEN],
    ['an account that agreed to nothing', NEVER_AGREED],
  ])('%s → nothing is sent', async (_case, consent) => {
    expect(await sendAll(posthog, consent)).toEqual({});
  });
});

describe('UsageService.releasedFor', () => {
  const others = {
    'user-agreed': AGREED,
    'user-before': AGREED_BEFORE,
    'user-not-chosen': NOT_CHOSEN,
  };
  const ids = [...Object.keys(others), 'user-unknown'];

  it('answers the Users the gate releases its value for: usage chosen under the documents that name it', async () => {
    turnOn('pushSent');
    const service = serviceFor(new PostHogStub(), usersWith(NEVER_AGREED, others));

    expect([...(await service.releasedFor('pushSent', ids))]).toEqual(['user-agreed']);
  });

  it('answers none while the gate is off, and none when no usage data is sent at all', async () => {
    const off = serviceFor(new PostHogStub(), usersWith(NEVER_AGREED, others));
    expect([...(await off.releasedFor('pushSent', ids))]).toEqual([]);

    turnOn('pushSent');
    const noToken = serviceFor(new PostHogStub(), usersWith(NEVER_AGREED, others), '');
    expect([...(await noToken.releasedFor('pushSent', ids))]).toEqual([]);
  });

  it('answers none, with one warning of the error type only, when the consents cannot be read', async () => {
    turnOn('pushSent');
    const warned: string[] = [];
    vi.spyOn(Logger.prototype, 'warn').mockImplementation((line: unknown) => {
      warned.push(String(line));
    });
    const users = {
      storedConsents: (): Promise<never> => Promise.reject(new TypeError('The database is away')),
    };
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the service calls
    const service = serviceFor(new PostHogStub(), users as unknown as UsersService);

    expect([...(await service.releasedFor('pushSent', ids))]).toEqual([]);
    expect(warned).toEqual(['The consents of 4 Users could not be read for a usage value (TypeError)']);
  });
});
