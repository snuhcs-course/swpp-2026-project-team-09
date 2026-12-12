/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { type POLICY } from '../src/usage/usage-events.js';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { ask, postAssistantMessages } from './assistant.js';
import { putConsent } from './consent.js';
import { agreeToPolicy } from './gates.js';
import { signInUser, type TestUser } from './friends.js';
import { captureJsonLines, linesOf, requestLine, useJsonLogs } from './request-logs.js';
import { ScriptedModel } from './scripted-model.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// What of a model run waits for the privacy policy's wording (P08 ticket 19, the review of pull request 1044),
// through the started server, its database and a stand-in for PostHog's client: `assistant_run_completed` carries the
// outcome, the time and the question's number, and its model, its steps and the account's age only once their gates
// are on; and the run's log line is written only for a request that names the app's session, which the app sends
// only for a User who chose usage data.

const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const TIES = { context_id: CONTEXT, session_id: SESSION, app_release: RELEASE };
const RUN_LINE = "The Assistant's run ended";
// Every property of the run that a gate holds back, and the account's age.
const GATED = ['model', 'via', 'steps', 'tool_calls', 'tool_errors', 'tool_ms', 'finish', 'tools', 'account_age_days'];

const posthog = new PostHogStub();
const model = new ScriptedModel();
let app: INestApplication<Server>;
// The started app's own gates: startApp imports the server's modules afresh, so they are read after it.
let policy: typeof POLICY;

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, model.model, [], undefined, undefined, { posthog: posthog.clients });
  ({ POLICY: policy } = await import('../src/usage/usage-events.js'));
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  posthog.reset();
});

afterEach(() => {
  vi.restoreAllMocks();
  policy.runModel = false;
  policy.runSteps = false;
  policy.accountAge = false;
});

async function chooser(): Promise<TestUser> {
  const user = await signInUser(app);
  await putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204);
  // Under the documents that name the gates' values (P08 ticket 22): a gate a test turns on releases them for this User.
  await agreeToPolicy(app, user.id);
  return user;
}

// The User's events once `count` reached the stand-in, by name, with their properties.
async function sentFor(user: TestUser, count: number): Promise<Record<string, Record<string, unknown>>> {
  await vi.waitFor(() => {
    expect(posthog.of(user.id).length).toBeGreaterThanOrEqual(count);
  });
  await settle();
  const sent = posthog.of(user.id);
  expect(sent).toHaveLength(count);
  return Object.fromEntries(sent.map(({ event, properties }) => [event, properties]));
}

const asApp = <T extends { set: (name: string, value: string) => T }>(sending: T): T =>
  sending.set('X-Context-Id', CONTEXT).set('X-Session-Id', SESSION).set('X-App-Release', RELEASE);

function toolThenAnswer(): void {
  model.script({ tool: 'showOnMap', input: { layer: 'dining' } }, { text: '식당을 지도에 표시했어요.' });
}

describe('assistant_run_completed and its gates', () => {
  it('while the policy names none of them → no model, no step or tool count, no finish reason, no account age', async () => {
    const user = await chooser();
    toolThenAnswer();

    await asApp(postAssistantMessages(app, user.accessToken, ask('식당 보여줘'))).expect(200);

    const sent = await sentFor(user, 2);
    expect(Object.keys(sent.assistant_run_completed ?? {}).toSorted()).toEqual(
      ['outcome', 'source', 'total_ms', 'user_messages', ...Object.keys(TIES)].toSorted(),
    );
    for (const name of GATED) {
      expect(sent.assistant_run_completed).not.toHaveProperty(name);
      expect(sent.assistant_reply_completed).not.toHaveProperty(name);
    }
  });

  it("once the policy names them → also its model, its steps, its tool calls and the account's age in days", async () => {
    policy.runModel = true;
    policy.runSteps = true;
    policy.accountAge = true;
    const user = await chooser();
    toolThenAnswer();

    await asApp(postAssistantMessages(app, user.accessToken, ask('식당 보여줘'))).expect(200);

    const sent = await sentFor(user, 2);
    const { total_ms: totalMs, tool_ms: toolMs, ...run } = sent.assistant_run_completed ?? {};
    expect(run).toEqual({
      model: 'anthropic/claude-haiku-5.5',
      via: 'openrouter',
      steps: 2,
      user_messages: 1,
      tool_calls: 1,
      tool_errors: 0,
      finish: 'stop',
      outcome: 'answered',
      source: 'server',
      // The User signed in during this test.
      account_age_days: 0,
      ...TIES,
    });
    expect(Number(toolMs)).toBeLessThanOrEqual(Number(totalMs));
    expect(sent.assistant_reply_completed).toEqual({ source: 'server', account_age_days: 0, ...TIES });
  });
});

describe("The run's log line", () => {
  it('is written for a request that names its session: counts and times, and neither id of the app', async () => {
    const user = await chooser();
    await useJsonLogs(app);
    const { lines } = captureJsonLines();
    toolThenAnswer();

    const answer = await asApp(postAssistantMessages(app, user.accessToken, ask('식당 보여줘'))).expect(200);

    // The request's own line is its last: every line of the run is written by then.
    await requestLine(lines, 'POST /assistant/messages');
    const found = await linesOf(lines, answer.headers['x-request-id']);
    const run = found.filter(({ message }) => message.startsWith(RUN_LINE));
    expect(run).toHaveLength(1);
    expect(run[0]?.message).toMatch(/: answered, 2 steps, 1 tool calls, \d+ ms \(\d+ ms in tools\), tokens /u);
    expect(run[0]).not.toHaveProperty('context_id');
    expect(run[0]).not.toHaveProperty('session_id');
  });

  it('is not written for a User who did not choose usage data, whose app names no session', async () => {
    const user = await signInUser(app);
    await useJsonLogs(app);
    const { lines } = captureJsonLines();
    model.script({ text: '안녕하세요.' });

    // As the app sends it for such a User: the flow as since ticket 18, and no session.
    const answer = await postAssistantMessages(app, user.accessToken, ask('안녕'))
      .set('X-Context-Id', CONTEXT)
      .expect(200);

    // The request's own line is its last: every line of the run is written by then.
    await requestLine(lines, 'POST /assistant/messages');
    const found = await linesOf(lines, answer.headers['x-request-id']);
    expect(found.filter(({ message }) => message.startsWith(RUN_LINE))).toEqual([]);
    expect(JSON.stringify(found)).not.toContain(CONTEXT);
    await settle();
    expect(posthog.of(user.id)).toEqual([]);
  });
});
