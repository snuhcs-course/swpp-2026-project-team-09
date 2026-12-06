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
import { makeQuest } from './quests.js';
import { captureJsonLines, linesOf, useJsonLogs } from './request-logs.js';
import { ScriptedModel } from './scripted-model.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// What ties the main server's usage events to the app's (P08 ticket 19), through the started server, its database and
// a stand-in for PostHog's client: the app's flow, session and Release from the request's headers on its own User's
// events and its log lines; a run of the model recorded once, answered or not; an old app that sends no header; and
// the values that wait for the privacy policy's wording, which are not sent.

const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const TIES = { context_id: CONTEXT, session_id: SESSION, app_release: RELEASE };
const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;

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

afterEach(() => {
  vi.restoreAllMocks();
  policy.runSteps = false;
});

beforeEach(() => {
  posthog.reset();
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

const party = {
  title: '저녁',
  subQuest: { title: '저녁', startsAt: new Date(Date.now() + 86_400_000).toISOString() },
};

describe("A request with the app's headers", () => {
  it('puts its flow, session and Release on the event it sends, and answers a request id', async () => {
    const user = await chooser();

    const answer = await asApp(makeQuest(app, user, party)).expect(201);

    expect(answer.headers['x-request-id']).toMatch(UUID);
    expect(await sentFor(user, 1)).toEqual({
      party_creation_completed: {
        visibility: 'private',
        invited_count: 0,
        global_event: false,
        source: 'server',
        ...TIES,
      },
    });
  });

  it("puts neither the flow nor the session on the request's log lines while the policy names no log", async () => {
    const user = await chooser();
    await useJsonLogs(app);
    const { lines } = captureJsonLines();

    const answer = await asApp(makeQuest(app, user, party)).expect(201);

    const found = await linesOf(lines, answer.headers['x-request-id']);
    expect(found.length).toBeGreaterThan(0);
    for (const line of found) {
      expect(line).not.toHaveProperty('context_id');
      expect(line).not.toHaveProperty('session_id');
    }
  });

  it('ignores a session and a Release that are not in their shape', async () => {
    const user = await chooser();

    await makeQuest(app, user, party)
      .set('X-Session-Id', 'someone@snu.ac.kr')
      .set('X-App-Release', 'a release with spaces')
      .expect(201);

    expect(await sentFor(user, 1)).toEqual({
      party_creation_completed: { visibility: 'private', invited_count: 0, global_event: false, source: 'server' },
    });
  });
});

describe('An old app, which sends none of the headers', () => {
  it('is answered as before, and its events carry the properties and the source only', async () => {
    const user = await chooser();
    model.script({ text: '안녕하세요.' });

    await makeQuest(app, user, party).expect(201);
    const reply = await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(200);

    expect(reply.body).toMatchObject({ text: '안녕하세요.' });
    const sent = await sentFor(user, 3);
    expect(sent.party_creation_completed).toEqual({
      visibility: 'private',
      invited_count: 0,
      global_event: false,
      source: 'server',
    });
    expect(sent.assistant_reply_completed).toEqual({ source: 'server' });
    expect(sent.assistant_run_completed).not.toHaveProperty('context_id');
    expect(sent.assistant_run_completed).not.toHaveProperty('session_id');
  });
});

// What the privacy policy does not name yet, and so no event carries.
const GATED = ['request_id', 'tools', 'input_tokens', 'output_tokens', 'cache_read_tokens', 'cache_write_tokens'];

describe('assistant_run_completed', () => {
  it("a run that answered sends one: its outcome, its time and the question's number, with the request's ties", async () => {
    const user = await chooser();
    model.script({ tool: 'showOnMap', input: { layer: 'dining' } }, { text: '식당을 지도에 표시했어요.' });

    await asApp(
      postAssistantMessages(app, user.accessToken, [
        { role: 'user', text: '안녕' },
        { role: 'assistant', text: '안녕하세요.' },
        { role: 'user', text: '식당 보여줘' },
      ]),
    ).expect(200);

    const sent = await sentFor(user, 2);
    expect(sent.assistant_reply_completed).toEqual({ source: 'server', ...TIES });
    const { total_ms: totalMs, ...run } = sent.assistant_run_completed ?? {};
    expect(run).toEqual({ user_messages: 2, outcome: 'answered', source: 'server', ...TIES });
    expect(totalMs).toEqual(expect.any(Number));
  });

  it('holds nothing of the question, the answer or a tool, and neither a request id nor a token count', async () => {
    const user = await chooser();
    model.script({ tool: 'showOnMap', input: { layer: 'dining' } }, { text: '식당을 지도에 표시했어요.' });

    await asApp(postAssistantMessages(app, user.accessToken, ask('학생회관 식당 보여줘'))).expect(200);

    const sent = await sentFor(user, 2);
    const written = JSON.stringify(sent);
    expect(written).not.toMatch(/학생회관|식당|dining/u);
    expect(written).not.toContain('showOnMap');
    for (const name of GATED) {
      expect(sent.assistant_run_completed).not.toHaveProperty(name);
    }
  });
});

describe('assistant_run_completed, of a run that did not answer or is not counted', () => {
  it('a run the provider failed (503) sends one with its outcome, and no assistant_reply_completed', async () => {
    const user = await chooser();
    model.script({ error: new Error('The provider failed') });

    await asApp(postAssistantMessages(app, user.accessToken, ask('안녕'))).expect(503);

    const sent = await sentFor(user, 1);
    expect(sent.assistant_run_completed).toMatchObject({ outcome: 'error', ...TIES });
  });

  it('a run that used every step on tools sends no_answer with the steps it took', async () => {
    policy.runSteps = true;
    const user = await chooser();
    const steps = Number(inject('settings').ASSISTANT_MAX_STEPS ?? 8);
    model.script(...Array.from({ length: steps }, () => ({ tool: 'showOnMap', input: { layer: 'dining' } })));

    await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(503);

    const sent = await sentFor(user, 1);
    expect(sent.assistant_run_completed).toMatchObject({
      steps,
      tool_calls: steps,
      finish: 'tool-calls',
      outcome: 'no_answer',
    });
  });

  it('for a User who did not choose usage data sends nothing', async () => {
    const user = await signInUser(app);
    model.script({ text: '안녕하세요.' });

    await asApp(postAssistantMessages(app, user.accessToken, ask('안녕'))).expect(200);

    await settle();
    expect(posthog.events).toEqual([]);
  });
});

describe('assistant_run_completed and the answer', () => {
  it('does not keep the answer waiting for PostHog, and a PostHog that fails does not fail the answer', async () => {
    const user = await chooser();
    model.script({ text: '안녕하세요.' });
    posthog.hangs();

    await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(200);

    posthog.reset();
    posthog.throws(new Error('PostHog is down'));
    model.script({ text: '안녕하세요.' });
    await postAssistantMessages(app, user.accessToken, ask('안녕')).expect(200);
  });
});
