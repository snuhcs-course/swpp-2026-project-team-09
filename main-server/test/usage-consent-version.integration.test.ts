/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type LOG_POLICY } from '../src/common/logger.js';
import { type POLICY, POLICY_CONSENT_VERSION } from '../src/usage/usage-events.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { ask, postAssistantMessages } from './assistant.js';
import { putConsent } from './consent.js';
import { signInUser, type TestUser } from './friends.js';
import { allOff, asShipped, gatesNow, storeConsentVersion } from './gates.js';
import { markDone, ownQuest } from './quests.js';
import { captureJsonLines, requestLine, useJsonLogs } from './request-logs.js';
import { ScriptedModel } from './scripted-model.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// The gates as the code ships them, through the started server, its database and a stand-in for PostHog's client (P08
// ticket 22): what a request of the app sends to PostHog and writes to the log for a User who chose usage data under
// the documents that name the gates' values (consent version 3), for one who chose it under the documents before
// them (version 2), and for one who chose none. The versions are stored on the account as they are, so the tests hold
// whether the server's own `CONSENT_VERSION` is 2 or 3.

vi.setConfig({ testTimeout: 30_000 });

const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const TIES = { context_id: CONTEXT, session_id: SESSION, app_release: RELEASE };
// What `assistant_run_completed` holds on the main line, and what the gates add to it.
const RUN_BEFORE = ['outcome', 'source', 'total_ms', 'user_messages', ...Object.keys(TIES)];
const RUN_GATED = [
  'model',
  'via',
  'steps',
  'tool_calls',
  'tool_errors',
  'tool_ms',
  'finish',
  'tools',
  'input_tokens',
  'output_tokens',
  'cache_read_tokens',
  'cache_write_tokens',
  'request_id',
  'account_age_days',
];

const posthog = new PostHogStub();
const model = new ScriptedModel();
let app: INestApplication<Server>;
// The started app's own gates: startApp imports the server's modules afresh, and turns every gate off.
let policy: typeof POLICY;
let logPolicy: typeof LOG_POLICY;

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, model.model, [], undefined, undefined, { posthog: posthog.clients });
  ({ policy, logPolicy } = await gatesNow());
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  posthog.reset();
  asShipped(policy, logPolicy);
});

afterEach(() => {
  vi.restoreAllMocks();
  allOff(policy, logPolicy);
});

// A User who chose usage data, with this version of the documents stored on the account.
async function chooser(version: number): Promise<TestUser> {
  const user = await signInUser(app);
  await putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204);
  await storeConsentVersion(app, user.id, version);
  return user;
}

const asApp = <T extends { set: (name: string, value: string) => T }>(sending: T): T =>
  sending.set('X-Context-Id', CONTEXT).set('X-Session-Id', SESSION).set('X-App-Release', RELEASE);

// A question the model answers after one tool, as the app asks it, and a mark of done on the User's own Quest.
// Answers the request id of the question.
async function useApp(user: TestUser): Promise<unknown> {
  model.script({ tool: 'showOnMap', input: { layer: 'dining' } }, { text: '식당을 지도에 표시했어요.' });
  const answer = await asApp(postAssistantMessages(app, user.accessToken, ask('식당 보여줘'))).expect(200);
  const questId = await ownQuest(app, user);
  await markDone(app, user, questId).expect(204);
  return answer.headers['x-request-id'];
}

// The User's events once nothing more comes, by name, with their properties.
async function sentFor(user: TestUser): Promise<Record<string, Record<string, unknown>>> {
  await settle();
  await settle();
  return Object.fromEntries(posthog.of(user.id).map(({ event, properties }) => [event, properties]));
}

describe('With the gates as the code ships them, what the main server sends to PostHog', () => {
  it('usage chosen under consent version 3 → every value the policy names, on the run, the reply and the change', async () => {
    const user = await chooser(POLICY_CONSENT_VERSION);

    const requestId = await useApp(user);

    const sent = await sentFor(user);
    expect(Object.keys(sent.assistant_run_completed ?? {}).toSorted()).toEqual(
      [...RUN_BEFORE, ...RUN_GATED].toSorted(),
    );
    expect(sent.assistant_run_completed).toMatchObject({
      model: 'anthropic/claude-haiku-5.5',
      via: 'openrouter',
      steps: 2,
      tool_calls: 1,
      tool_errors: 0,
      finish: 'stop',
      tools: ['showOnMap'],
      outcome: 'answered',
      request_id: requestId,
      // The User signed in during this test.
      account_age_days: 0,
      ...TIES,
    });
    expect(sent.assistant_reply_completed).toEqual({
      source: 'server',
      request_id: requestId,
      account_age_days: 0,
      ...TIES,
    });
    expect(sent.quest_changed).toMatchObject({ change: 'done', party: false, account_age_days: 0 });
  });
});

describe('With the gates as the code ships them, for the accounts they release nothing for', () => {
  it('usage chosen under consent version 2 → exactly what the main line sends for it', async () => {
    const user = await chooser(POLICY_CONSENT_VERSION - 1);

    await useApp(user);

    const sent = await sentFor(user);
    for (const properties of Object.values(sent)) {
      for (const name of RUN_GATED) {
        expect(properties).not.toHaveProperty(name);
      }
    }
    expect(sent).not.toHaveProperty('quest_changed');
    if (CONSENT_VERSION < POLICY_CONSENT_VERSION) {
      // While the server's documents are version 2: the events of before the gates, as they were.
      expect(Object.keys(sent).toSorted()).toEqual(
        ['assistant_reply_completed', 'assistant_run_completed', 'party_creation_completed'].toSorted(),
      );
      expect(Object.keys(sent.assistant_run_completed ?? {}).toSorted()).toEqual(RUN_BEFORE.toSorted());
      expect(sent.assistant_reply_completed).toEqual({ source: 'server', ...TIES });
    } else {
      // Once the server publishes version 3, an account still at version 2 is sent nothing until it agrees again.
      expect(sent).toEqual({});
    }
  });

  it('no usage choice → nothing', async () => {
    const user = await signInUser(app);

    await useApp(user);

    expect(await sentFor(user)).toEqual({});
    expect(posthog.events).toEqual([]);
  });
});

async function lineOf(user: TestUser, session: boolean): Promise<Record<string, unknown>> {
  await useJsonLogs(app);
  const { lines } = captureJsonLines();
  model.script({ text: '안녕하세요.' });
  const asking = postAssistantMessages(app, user.accessToken, ask('안녕')).set('X-Context-Id', CONTEXT);
  await (session ? asking.set('X-Session-Id', SESSION) : asking).expect(200);
  return requestLine(lines, 'POST /assistant/messages');
}

describe("With the gates as the code ships them, the request's log line", () => {
  it('usage chosen under consent version 3, with the session the app names → the session and the flow', async () => {
    const line = await lineOf(await chooser(POLICY_CONSENT_VERSION), true);

    expect(line).toMatchObject({ session_id: SESSION, context_id: CONTEXT });
  });

  it('usage chosen under consent version 2, though its app names a session → neither id', async () => {
    const line = await lineOf(await chooser(POLICY_CONSENT_VERSION - 1), true);

    expect(line).not.toHaveProperty('session_id');
    expect(line).not.toHaveProperty('context_id');
  });

  it('no usage choice, whose app names its flow and no session → neither id', async () => {
    const line = await lineOf(await signInUser(app), false);

    expect(line).not.toHaveProperty('session_id');
    expect(line).not.toHaveProperty('context_id');
  });
});
