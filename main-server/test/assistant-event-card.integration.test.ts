/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { GlobalEvent, PrismaClient } from '../src/generated/prisma/client.js';
import { BODY_MAX } from '../src/assistant/tools/read-global-event.js';
import { ask, postAssistantMessages } from './assistant.js';
import { connectToDatabase, storeEvent } from './quests.js';
import { ScriptedModel } from './scripted-model.js';
import { signIn } from './sign-in.js';
import { startApp } from './start-app.js';
import { refuseKakao } from './walking-route.js';

// A question asked from a Global Event's card reaches the Assistant with the event's id, and readGlobalEvent gives that
// one event with its whole description, while a search still cuts each candidate's at 150 characters (P05 ticket 124).
// The scripted model stands in for the model: no model is called. The events are in 2067, a year no other file uses.

let app: INestApplication<Server>;
let prisma: PrismaClient;
let accessToken: string;
const model = new ScriptedModel();

beforeAll(async () => {
  app = await startApp(inject('settings'), [], refuseKakao, model.model);
  prisma = connectToDatabase();
  ({ accessToken } = await signIn(app));
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

// A body whose speaker and way to apply come long after its first 150 characters.
const BODY = `${'서울대학교 해외탐방 프로그램 설명회를 안내합니다. '.repeat(10)}\n연사: 김서연 국제협력본부 팀장\n신청: 12월 20일까지 mysnu에서`;

function storeAt(koreaTime: string, description: string): Promise<GlobalEvent> {
  const startsAt = new Date(`${koreaTime}+09:00`);
  return storeEvent(prisma, {
    title: '해외탐방 설명회',
    description,
    startsAt,
    endsAt: new Date(startsAt.getTime() + 2 * 60 * 60 * 1000),
  });
}

const fromCard = (event: { id: string }): object => ({
  clientCapabilities: ['answer'],
  context: { card: { kind: 'event', key: event.id } },
});

const readSchema = z.array(
  z.union([
    z.object({ result: z.literal('found'), event: z.object({ id: z.string(), description: z.string() }) }),
    z.object({ result: z.literal('none'), reason: z.string() }),
  ]),
);

function lastUserText(): string {
  const prompt = model.received()[0]?.prompt ?? [];
  const user = prompt.findLast((message) => message.role === 'user');
  return (user?.content ?? []).map((part) => (part.type === 'text' ? part.text : '')).join('');
}

describe('A question from a Global Event card', () => {
  it('names the event by its id, and readGlobalEvent gives its whole description', async () => {
    expect(BODY.length).toBeGreaterThan(150);
    const event = await storeAt('2067-03-10T15:00:00', BODY);
    model.script({ tool: 'readGlobalEvent', input: { id: event.id } }, { text: '연사는 김서연 팀장이에요.' });

    const response = await postAssistantMessages(
      app,
      accessToken,
      ask('「해외탐방 설명회」(행사)에 대해: 연사가 누구야?'),
      fromCard(event),
    );

    expect(response.status).toBe(200);
    expect(lastUserText()).toContain(`[Card: event ${event.id}]`);
    expect(model.system()).toContain('readGlobalEvent with the id of a [Card: event id] line');
    const [read] = readSchema.parse(model.toolResults());
    expect(read).toEqual({
      result: 'found',
      event: expect.objectContaining({
        id: event.id,
        description: `<data label="globalEvent.description">${BODY}</data>`,
      }) as unknown,
    });
    expect(JSON.stringify(read)).toContain('연사: 김서연 국제협력본부 팀장');
  });

  it(`cuts a description past ${BODY_MAX} characters, and says so`, async () => {
    const event = await storeAt('2067-03-11T15:00:00', '가'.repeat(BODY_MAX + 1));
    model.script({ tool: 'readGlobalEvent', input: { id: event.id } }, { text: '…' });

    await postAssistantMessages(app, accessToken, ask('「해외탐방 설명회」(행사)에 대해: 요약해 줘'), fromCard(event));

    expect(model.toolResults()).toEqual([
      expect.objectContaining({
        event: expect.objectContaining({
          description: `<data label="globalEvent.description">${'가'.repeat(BODY_MAX)}</data>`,
          descriptionCut: true,
        }) as unknown,
      }),
    ]);
  });
});

describe('A Global Event card the server cannot read', () => {
  it('answers none for an event that has ended or that no one published, as for a guide key not found', async () => {
    const ended = await storeAt('2020-03-10T15:00:00', BODY);
    const draft = await storeEvent(prisma, { description: BODY, state: 'draft' });
    const unknown = '0b7e6f5a-4c3d-4e2f-9a1b-8c7d6e5f4a3b';
    model.script(
      { tool: 'readGlobalEvent', input: { id: ended.id } },
      { tool: 'readGlobalEvent', input: { id: draft.id } },
      { tool: 'readGlobalEvent', input: { id: unknown } },
      { text: '…' },
    );

    await postAssistantMessages(app, accessToken, ask('「해외탐방 설명회」(행사)에 대해: 요약해 줘'), fromCard(ended));

    expect(readSchema.parse(model.toolResults()).map(({ result }) => result)).toEqual(['none', 'none', 'none']);
  });

  it('refuses a card whose event key is not an id', async () => {
    model.script({ text: '…' });

    const response = await postAssistantMessages(app, accessToken, ask('요약해 줘'), {
      clientCapabilities: ['answer'],
      context: { card: { kind: 'event', key: '해외탐방 설명회' } },
    });

    expect(response.status).toBe(400);
  });
});

describe('A search of several events', () => {
  it('still cuts each description at 150 characters', async () => {
    await storeAt('2067-04-10T10:00:00', BODY);
    await storeAt('2067-04-10T14:00:00', BODY);
    model.script({ tool: 'searchGlobalEvents', input: { from: '2067-04-10', to: '2067-04-10' } }, { text: '…' });

    await postAssistantMessages(app, accessToken, ask('4월 10일 행사 있어?'));

    const [result] = z
      .array(z.object({ events: z.array(z.object({ description: z.string() })) }))
      .parse(model.toolResults());
    expect(result?.events.map(({ description }) => description)).toEqual([
      `<data label="globalEvent.description">${BODY.slice(0, 150)}</data>`,
      `<data label="globalEvent.description">${BODY.slice(0, 150)}</data>`,
    ]);
  });
});
