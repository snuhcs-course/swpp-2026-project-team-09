/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Logger } from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { requestContext, type RequestContextValues } from '../src/common/request-context.js';
import { type Settings } from '../src/common/settings.js';
import { POLICY } from '../src/usage/usage-events.js';
import { SHUTDOWN_TIMEOUT_MS, UsageService } from '../src/usage/usage.service.js';
import { type StoredConsent } from '../src/users/consent.js';
import { type UsersService } from '../src/users/users.service.js';
import { AGREED } from './gates.js';
import { PostHogStub, POSTHOG_TOKEN } from './usage.js';

// UsageService with a stand-in client and a stand-in account: no token makes no client; the consent is read for each
// event; a failure of the read or of PostHog is one warning without the token; the application's close flushes.

const USER = '3f2c1b7e-0000-4000-8000-000000000001';

function settingsWith(token: string): ConfigService<Settings, true> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the service calls
  return { get: () => token } as unknown as ConfigService<Settings, true>;
}

// The account's consent as the service reads it, one answer for each read, and the Users it was read for: usage chosen
// or not, under the documents that name the gates' values (`AGREED`).
function usersAnswering(...answers: (boolean | Error)[]): UsersService & { reads: string[] } {
  const reads: string[] = [];
  const users = {
    reads,
    storedConsent: (id: string): Promise<StoredConsent> => {
      reads.push(id);
      const answer = answers.shift() ?? true;
      return answer instanceof Error ? Promise.reject(answer) : Promise.resolve({ ...AGREED, usageConsent: answer });
    },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the service calls
  return users as unknown as UsersService & { reads: string[] };
}

let posthog: PostHogStub;
let warned: string[];

beforeEach(() => {
  posthog = new PostHogStub();
  warned = [];
  vi.spyOn(Logger.prototype, 'warn').mockImplementation((line: unknown) => {
    warned.push(String(line));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

// Lets the service's read and send, which the caller does not wait for, run: a few turns of the microtask queue.
async function drained(turns = 10): Promise<void> {
  if (turns > 0) {
    await Promise.resolve();
    await drained(turns - 1);
  }
}

function withToken(users: UsersService = usersAnswering()): UsageService {
  return new UsageService(posthog.clients, settingsWith(POSTHOG_TOKEN), users);
}

describe('UsageService without a token', () => {
  it('makes no client, reads no account and sends nothing', async () => {
    const factory = vi.fn(posthog.clients);
    const users = usersAnswering(true);
    const service = new UsageService(factory, settingsWith(''), users);

    service.sent(USER, 'assistant_reply_completed', {});
    await drained();
    await service.onApplicationShutdown();

    expect(factory).not.toHaveBeenCalled();
    expect(users.reads).toEqual([]);
    expect(posthog.events).toEqual([]);
  });
});

describe('UsageService with a token', () => {
  it('sends the event with the User id as distinctId, its properties and source server, once the consent holds', async () => {
    const service = withToken(usersAnswering(true));

    service.sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    await drained();

    expect(posthog.tokens).toEqual([POSTHOG_TOKEN]);
    expect(posthog.events).toEqual([
      {
        distinctId: USER,
        event: 'party_join_answered',
        properties: { answer: 'approved', minutes: 3, source: 'server' },
      },
    ]);
  });

  it('reads the consent again for each event: what the account says at the time decides', async () => {
    const users = usersAnswering(true, false, true);
    const service = withToken(users);

    service.sent(USER, 'party_creation_completed', { visibility: 'public', invited_count: 0, global_event: false });
    await drained();
    service.sent(USER, 'party_creation_completed', { visibility: 'private', invited_count: 0, global_event: false });
    await drained();
    service.sent(USER, 'party_creation_completed', { visibility: 'public', invited_count: 0, global_event: false });
    await drained();

    expect(users.reads).toEqual([USER, USER, USER]);
    expect(posthog.events.map(({ properties }) => properties.visibility)).toEqual(['public', 'public']);
  });
});

// A request as the middleware and the guards leave it: the app named its flow, its session and its Release.
const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const OTHER = '3f2c1b7e-0000-4000-8000-000000000002';

function request(more: Partial<RequestContextValues> = {}): RequestContextValues {
  return {
    reqId: 'c0ffee00-0000-4000-8000-000000000001',
    startedAt: 0,
    userId: USER,
    contextId: CONTEXT,
    sessionId: SESSION,
    appRelease: RELEASE,
    ...more,
  };
}

describe("UsageService in a request (P08 ticket 19): the request's ties", () => {
  afterEach(() => {
    POLICY.requestId = false;
  });

  it("puts the flow, the session and the Release on the request's own User's event", async () => {
    const service = withToken();

    requestContext.run(request(), () => {
      service.sent(USER, 'party_join_answered', { answer: 'approved', minutes: 3 });
    });
    await drained();

    expect(posthog.events.map(({ properties }) => properties)).toEqual([
      {
        answer: 'approved',
        minutes: 3,
        source: 'server',
        context_id: CONTEXT,
        session_id: SESSION,
        app_release: RELEASE,
      },
    ]);
  });

  it("puts none of them on another User's event sent during the request", async () => {
    const service = withToken();

    requestContext.run(request(), () => {
      service.sent(OTHER, 'party_join_completed', {
        how: 'request_accepted',
        friends_in_party: 0,
        strangers_in_party: 1,
        leader_was_friend: false,
      });
    });
    await drained();

    expect(posthog.events).toHaveLength(1);
    expect(posthog.events[0]?.properties).toMatchObject({ how: 'request_accepted', source: 'server' });
    for (const name of ['context_id', 'session_id', 'app_release', 'request_id']) {
      expect(posthog.events[0]?.properties).not.toHaveProperty(name);
    }
  });
});

describe("UsageService in a request: when the ties are read, and the request's id", () => {
  afterEach(() => {
    POLICY.requestId = false;
  });

  it('an old app that names nothing → the properties and the source only', async () => {
    const service = withToken();

    requestContext.run({ reqId: 'req-1', startedAt: 0, userId: USER }, () => {
      service.sent(USER, 'party_join_answered', { answer: 'declined', minutes: 0 });
    });
    await drained();

    expect(posthog.events.map(({ properties }) => properties)).toEqual([
      { answer: 'declined', minutes: 0, source: 'server' },
    ]);
  });

  it("reads the ties as the event is started, so the send after the request's end still carries them", async () => {
    const service = withToken();

    requestContext.run(request(), () => {
      service.sentReading(USER, 'party_join_requested', async () => {
        await drained(3);
        return { leader_was_friend: true };
      });
    });
    await drained(20);

    expect(posthog.events[0]?.properties).toMatchObject({ context_id: CONTEXT, session_id: SESSION });
  });

  it("sends the request's id only once the policy names it", async () => {
    const service = withToken();
    const send = (): void => {
      requestContext.run(request(), () => {
        service.sent(USER, 'party_join_answered', { answer: 'approved', minutes: 1 });
      });
    };

    send();
    await drained();
    POLICY.requestId = true;
    send();
    await drained();

    expect(posthog.events[0]?.properties).not.toHaveProperty('request_id');
    expect(posthog.events[1]?.properties).toMatchObject({ request_id: 'c0ffee00-0000-4000-8000-000000000001' });
  });
});

describe('UsageService.sentReading', () => {
  it('reads the properties of sentReading only once the consent holds, and drops the event when the read fails', async () => {
    const service = withToken(usersAnswering(false, true, true));
    const read = vi.fn(() => Promise.resolve({ leader_was_friend: true }));

    service.sentReading(USER, 'party_join_requested', read);
    await drained();
    expect(read).not.toHaveBeenCalled();

    service.sentReading(USER, 'party_join_requested', read);
    await drained();
    service.sentReading(USER, 'party_join_requested', () => Promise.reject(new TypeError('boom')));
    await drained();

    expect(read).toHaveBeenCalledTimes(1);
    expect(posthog.events).toEqual([
      { distinctId: USER, event: 'party_join_requested', properties: { leader_was_friend: true, source: 'server' } },
    ]);
    expect(warned).toEqual([
      `The usage event party_join_requested of User ${USER} was dropped: its properties could not be read (TypeError)`,
    ]);
  });
});

describe('UsageService at the close', () => {
  it("calls the client's shutdown when the application closes, with a limit of a few seconds", async () => {
    const service = withToken();

    await service.onApplicationShutdown();

    expect(posthog.shutdowns).toEqual([SHUTDOWN_TIMEOUT_MS]);
    expect(SHUTDOWN_TIMEOUT_MS).toBeLessThanOrEqual(5000);
  });
});

describe('UsageService failing', () => {
  it('drops the event when the consent cannot be read, with one warning that names the error type only', async () => {
    const service = withToken(usersAnswering(new Error(`connection to ${POSTHOG_TOKEN} refused`)));

    service.sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(posthog.events).toEqual([]);
    expect(warned).toEqual([
      `The usage event assistant_reply_completed of User ${USER} was dropped: its consent could not be read (Error)`,
    ]);
  });

  it.each([
    [
      'a capture that rejects',
      (error: Error): void => {
        posthog.throws(error);
      },
    ],
    [
      "a failure posthog-node reports through 'error'",
      (error: Error): void => {
        posthog.reports(error);
      },
    ],
  ])('logs %s once, naming the type and its cause, never the token or the message', async (_case, fail) => {
    const service = withToken(usersAnswering(true));
    const cause = new Error(`timed out for ${POSTHOG_TOKEN}`);
    cause.name = 'AbortError';
    const error = new Error(`Capture batch to ${POSTHOG_TOKEN} did not fully deliver`, { cause });
    error.name = 'CaptureError';
    fail(error);

    service.sent(USER, 'assistant_reply_completed', {});
    await drained();

    expect(warned).toEqual(['A usage event was not sent to PostHog: CaptureError (AbortError)']);
    expect(warned.join('\n')).not.toContain(POSTHOG_TOKEN);
  });
});
