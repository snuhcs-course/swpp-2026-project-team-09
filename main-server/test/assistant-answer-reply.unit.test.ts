/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { runFeature } from '../src/assistant/adapter.js';
import { FIXED_SENTENCE } from '../src/assistant/wordless-reply.js';
import {
  type AnswerReply,
  type Lookup,
  NO_CONTEXT,
  type Plan,
  type RequestContext,
} from '../src/assistant/dto/answer.dto.js';
import { defineTool, type Feature, type Request } from '../src/assistant/feature.js';
import { ScriptedModel } from './scripted-model.js';

// What a run carries between the request and the reply for an answer drawn on the map: the request context every tool
// is given, and the answer a tool puts in the reply.

const LIMITS = { maxSteps: 4, timeoutMs: 5000, maxOutputTokens: 1000 };

const ANSWER: AnswerReply = {
  input: {
    kind: 'meal',
    date: '2027-03-02',
    meal: 'lunch',
    people: [{ userId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d', constraints: [] }],
    window: { from: null, until: null },
    placeId: null,
  },
  chips: [],
  plans: [],
  dropped: [],
  // A line, as a real answer of none has: one with nothing to read carries the model's words (run-reply.ts).
  noPlan: { reason: 'no-menu', lines: [[{ text: '아직 점심 메뉴가 없어요.', strong: false }]] },
};

const PLAN_301: Plan = {
  id: '301동식당',
  title: '301동식당에서 점심',
  place: { placeId: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed', label: '301동식당', latitude: 0, longitude: 0 },
  startAt: '2027-03-02T11:30:00+09:00',
  endAt: '2027-03-02T12:30:00+09:00',
  togetherMinutes: 60,
  meeting: null,
  parts: [],
  subQuests: [],
  lines: [],
  basis: [],
  scene: { people: [], places: [], routes: [], flags: [] },
  band: {
    range: { startAt: '2027-03-02T10:30:00+09:00', endAt: '2027-03-02T13:00:00+09:00' },
    now: '2027-03-02T09:00:00+09:00',
    lanes: [],
    startAt: '2027-03-02T11:30:00+09:00',
    endAt: '2027-03-02T12:30:00+09:00',
    text: '11:30–12:30 · 식사 60분',
  },
};

const LOOKUP: Lookup = {
  kind: 'way',
  chips: [{ kind: 'origin', text: '301동에서', userId: null }],
  lines: [[{ text: '걸어서 16분', strong: false }]],
  basis: [],
  scene: { people: [], places: [], routes: [], flags: [] },
  band: null,
  actions: [],
};

const model = new ScriptedModel();

// One tool, `plan`, that tells what location it was run with and puts `answer` in the reply.
function featureAnswering(answer: AnswerReply | null): Feature {
  return {
    instructions: 'test',
    tools: {
      plan: defineTool({
        description: 'Plans a meal.',
        input: z.object({}),
        run: (_, { context, presented }) => {
          presented.answer = answer;
          return Promise.resolve({ location: context.location });
        },
      }),
    },
  };
}

// One tool, `find`, that puts `lookup` in the reply.
function featureLookingUp(lookup: Lookup): Feature {
  return {
    instructions: 'test',
    tools: {
      find: defineTool({
        description: 'Finds a way.',
        input: z.object({}),
        run: (_, { presented }) => {
          presented.lookup = lookup;
          return Promise.resolve({ result: 'found' });
        },
      }),
    },
  };
}

function asker(context: RequestContext): Request {
  return { userId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d', now: new Date(), capabilities: ['answer'], context };
}

const ask = [{ role: 'user' as const, text: '배고파' }];

describe("A run's request context and answer", () => {
  it("gives every tool the asker's location", async () => {
    const location = { latitude: 37.4599, longitude: 126.9519 };
    model.script({ tool: 'plan', input: {} }, { text: '네' });

    await runFeature(model.model, featureAnswering(null), asker({ ...NO_CONTEXT, location }), ask, LIMITS);

    expect(model.toolResults()).toEqual([{ location }]);
  });

  it('replies with the answer a tool put there', async () => {
    model.script({ tool: 'plan', input: {} }, { text: '학생회관식당 어때요?' });

    const reply = await runFeature(model.model, featureAnswering(ANSWER), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: '학생회관식당 어때요?', answer: ANSWER });
  });

  it('replies with no answer when no tool put one there', async () => {
    model.script({ text: '안녕하세요!' });

    const reply = await runFeature(model.model, featureAnswering(ANSWER), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply.answer).toBeNull();
  });

  it('says the fixed sentence over an answer when no step wrote text', async () => {
    model.script({ tool: 'plan', input: {} }, { text: '' });

    const reply = await runFeature(model.model, featureAnswering(ANSWER), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: FIXED_SENTENCE, answer: ANSWER, noTextFinishReason: 'stop' });
  });

  // The user's phone (2026-11-26): a meal answer with no words went back as the fixed sentence, and the app wrote the
  // plan's own line in its place, "301동식당 · 11:30 · 걸음 4분 · 돌솥비빔밥 · 6,500원".
  it("recommends a meal answer's first plan in a sentence when no step wrote text", async () => {
    const planned = { ...ANSWER, plans: [PLAN_301], noPlan: null };
    model.script({ tool: 'plan', input: {} }, { text: '' });

    const reply = await runFeature(model.model, featureAnswering(planned), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({
      text: '가장 덜 걷는 301동식당을 추천해요.',
      answer: planned,
      noTextFinishReason: 'stop',
    });
  });
});

describe("A menu's answer when no step wrote text", () => {
  // By the menu rules the model writes nothing beside a menu's answer, opened at its Restaurant: no warning for it, so
  // that a meal answer left without words stands out in the log (Production, 2026-11-26).
  it('says the fixed sentence with no warning', async () => {
    const menu = { ...ANSWER, plans: [PLAN_301], noPlan: null, opened: '301동식당' };
    model.script({ tool: 'plan', input: {} }, { text: '' });

    const reply = await runFeature(model.model, featureAnswering(menu), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: FIXED_SENTENCE, answer: menu, noTextFinishReason: null });
  });
});

describe("A run's Lookup", () => {
  it('replies with the Lookup a tool put there', async () => {
    model.script({ tool: 'find', input: {} }, { text: '문화관은 여기예요.' });

    const reply = await runFeature(model.model, featureLookingUp(LOOKUP), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: '문화관은 여기예요.', answer: null, lookup: LOOKUP });
  });

  it('replies with no Lookup when no tool put one there', async () => {
    model.script({ text: '안녕하세요!' });

    const reply = await runFeature(model.model, featureLookingUp(LOOKUP), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply.lookup).toBeNull();
  });
});

describe('A Lookup when no step wrote text', () => {
  it('says nothing beside a way the map draws when no step wrote text', async () => {
    model.script({ tool: 'find', input: {} }, { text: '' });

    const reply = await runFeature(model.model, featureLookingUp(LOOKUP), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: '', lookup: LOOKUP, noTextFinishReason: null });
  });

  it.each([
    ['a menu', 'menu', '학생회관식당 점심'],
    ['a study area', 'study', '보는 범위에선 중앙도서관'],
    ['the shuttle', 'way', '셔틀은 지금 다니지 않아요'],
    ['a day', 'day', '내일 수업 2개'],
    ['the Tutorial Quests', 'tutorial', '세 곳을 돌면 15:40에 끝나요'],
    ['a Friend', 'friend', '민수는 지금 302동에 있어요'],
  ] as const)(
    'says nothing beside %s when no step wrote text, the app sending its lines back',
    async (_, kind, line) => {
      const lookup: Lookup = { ...LOOKUP, kind, lines: [[{ text: line, strong: false }]] };
      model.script({ tool: 'find', input: {} }, { text: '' });

      const reply = await runFeature(model.model, featureLookingUp(lookup), asker(NO_CONTEXT), ask, LIMITS);

      expect(reply).toMatchObject({ text: '', lookup, noTextFinishReason: null });
    },
  );

  it('says the fixed sentence beside a Lookup with no lines, so that the reply sent back has words', async () => {
    const bare: Lookup = { ...LOOKUP, kind: 'menu', lines: [] };
    model.script({ tool: 'find', input: {} }, { text: '' });

    const reply = await runFeature(model.model, featureLookingUp(bare), asker(NO_CONTEXT), ask, LIMITS);

    expect(reply).toMatchObject({ text: FIXED_SENTENCE, lookup: bare, noTextFinishReason: 'stop' });
  });
});
