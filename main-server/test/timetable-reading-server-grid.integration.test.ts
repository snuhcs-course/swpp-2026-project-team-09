/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { MockLanguageModelV4 } from 'ai/test';
import { readFileSync } from 'node:fs';
import { Server } from 'node:http';
import sharp from 'sharp';
import request from 'supertest';
import { inject } from 'vitest';
import { z } from 'zod';
import { signInUser } from './friends.js';
import { startApp } from './start-app.js';

// P06 ticket 213: the main server finds the class blocks on the picture when the app sends the picture alone, as the
// app found them before; an older app's blocks are read as sent; `findOnServer` has the server find its own even then.
// A stand-in answers for the model, which is never called for real: the tests read which blocks it was asked about.

type Result = Awaited<ReturnType<MockLanguageModelV4['doGenerate']>>;
type CallOptions = MockLanguageModelV4['doGenerateCalls'][number];

const NO_USAGE: Result['usage'] = {
  inputTokens: { total: undefined, noCache: undefined, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: undefined, text: undefined, reasoning: undefined },
};

// A reading with no class: what the model answers does not matter here, only what it was asked.
const NONE = { title: null, axis: [], blocks: [] };

const calls: CallOptions[] = [];
const model = new MockLanguageModelV4({
  provider: 'reading',
  modelId: 'reading',
  doGenerate: (options): Promise<Result> => {
    calls.push(options);
    return Promise.resolve({
      content: [{ type: 'text', text: JSON.stringify(NONE) }],
      finishReason: { unified: 'stop', raw: undefined },
      usage: NO_USAGE,
      warnings: [],
    });
  },
});

const FIXTURES = new URL('../../mobile/__tests__/fixtures/timetable-ocr/', import.meta.url);
const GRIDS = new URL('../eval/timetable-reading/grids/', import.meta.url);

// everytime-2: a 에브리타임 screenshot whose grid the phone found and saved (13 blocks in 5 columns).
const PICTURE = readFileSync(new URL('everytime-2.png', FIXTURES)).toString('base64');
const SAVED = z
  .object({ columns: z.number(), blocks: z.array(z.object({ column: z.number() })) })
  .parse(JSON.parse(readFileSync(new URL('everytime-2.json', GRIDS), 'utf8')));

// An older app's grid: three blocks in five columns.
const SENT = {
  columns: 5,
  blocks: [
    { column: 1, top: 500, bottom: 625, colour: [160, 200, 100], fades: false },
    { column: 3, top: 500, bottom: 625, colour: [160, 200, 100], fades: false },
    { column: 3, top: 1100, bottom: 1225, colour: [250, 165, 90], fades: false },
  ],
};

let app: INestApplication<Server>;

beforeAll(async () => {
  app = await startApp(inject('settings'), [], undefined, model);
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  calls.length = 0;
});

function post(accessToken: string, body: Record<string, unknown>): request.Test {
  return request(app.getHttpServer())
    .post('/timetable/readings')
    .set('Authorization', `Bearer ${accessToken}`)
    .send(body);
}

// The blocks the model was asked to place ("1. column 2, block 1"), from the first call: none on the whole picture.
function listedBlocks(): number {
  const prompt = JSON.stringify(calls[0]?.prompt ?? []);
  return prompt.match(/\d+\. column \d+, block \d+/gu)?.length ?? 0;
}

describe('a picture sent alone', () => {
  it('is read on the blocks the server finds on it, as many as the phone found, and says where the time went', async () => {
    const { accessToken } = await signInUser(app);

    const response = await post(accessToken, { image: PICTURE }).expect(200);

    expect(SAVED.blocks.length).toBeGreaterThan(0);
    expect(listedBlocks()).toBe(SAVED.blocks.length);
    const times = z
      .object({ findingMs: z.number(), modelMs: z.number(), checksMs: z.number() })
      .parse(z.object({ times: z.unknown() }).parse(response.body).times);
    expect(times.findingMs).toBeGreaterThan(0);
  });

  it('is read whole when the server finds no grid on it', async () => {
    const { accessToken } = await signInUser(app);
    const blank = await sharp({ create: { width: 900, height: 1800, channels: 3, background: '#ffffff' } })
      .png()
      .toBuffer();

    const response = await post(accessToken, { image: blank.toString('base64') }).expect(200);

    expect(calls).toHaveLength(1);
    expect(listedBlocks()).toBe(0);
    expect(response.body).toMatchObject({ kind: 'none' });
  });
});

describe("an older app's picture with its blocks", () => {
  it('is read on the blocks it sent', async () => {
    const { accessToken } = await signInUser(app);

    await post(accessToken, { image: PICTURE, grid: SENT }).expect(200);

    expect(listedBlocks()).toBe(SENT.blocks.length);
  });

  it("is read on the server's own blocks with findOnServer, for the evaluation", async () => {
    const { accessToken } = await signInUser(app);

    await post(accessToken, { image: PICTURE, grid: SENT, findOnServer: true }).expect(200);

    expect(listedBlocks()).toBe(SAVED.blocks.length);
  });

  it('refuses findOnServer that is not a boolean', async () => {
    const { accessToken } = await signInUser(app);

    await post(accessToken, { image: PICTURE, findOnServer: 'yes' }).expect(400);

    expect(calls).toHaveLength(0);
  });
});
