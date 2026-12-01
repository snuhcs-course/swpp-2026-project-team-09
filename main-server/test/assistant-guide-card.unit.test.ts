/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { CARD_CONTEXT_RULE } from '../src/assistant/card-context-rules.js';
import { chatAssistant } from '../src/assistant/chat/chat-assistant.js';
import { cardLines } from '../src/assistant/context-lines.js';
import { NO_CONTEXT, requestContextSchema } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { messagesFor } from '../src/assistant/run-messages.js';
import { getTutorial } from '../src/assistant/tutorial/get-tutorial.js';
import { TUTORIAL_RULES } from '../src/assistant/tutorial/tutorial-rules.js';
import { readTutorialContent, TUTORIAL_FILE, type TutorialContent } from '../src/tutorial/tutorial-content.js';
import { chatServicesWithoutData } from './chat-services.js';

// A question asked from a 새내기 가이드 item's card reaches the Assistant with the item's key beside the words, and
// getTutorial gives the item whole, with what its guide shows on the map (P05 ticket 119). Not checked with a model:
// these read the line, the tool's output and the built prompt only.

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';

// The seed's names of the Places the checked items name.
const NAMES = new Map([
  ['4', '신양인문학술정보관'],
  ['63', '학생회관'],
  ['67', 'NH농협두레문예관'],
  ['153', '우정원'],
  ['39', '제1공학관'],
]);
const placeNames = {
  numbered: (number: string): { name: string } | null => {
    const name = NAMES.get(number);
    return name === undefined ? null : { name };
  },
};

let content: TutorialContent;

beforeAll(async () => {
  content = await readTutorialContent(TUTORIAL_FILE);
});

const tutorialOf = (): Parameters<typeof getTutorial>[0] => ({
  quests: () => content.quests,
  categories: () => content.categories,
});

function contextOf(capabilities: ClientCapability[] = ['answer']): ToolContext {
  const presented: Presented = { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null };
  return {
    userId: ME,
    now: new Date('2026-12-01T10:00:00+09:00'),
    context: NO_CONTEXT,
    capabilities: new Set(capabilities),
    found: new FoundIds(),
    shown: null,
    presented,
    judged: new Map(),
    restaurants: new Map(),
  };
}

const foundSchema = z.object({ result: z.string(), quests: z.array(z.record(z.string(), z.unknown())) });

async function read(
  input: { questKey?: string; title?: string },
  context = contextOf(),
): Promise<z.infer<typeof foundSchema>> {
  return foundSchema.parse(await getTutorial(tutorialOf(), placeNames).run(input, context));
}

const asker = { userId: ME, now: new Date('2026-12-01T10:00:00+09:00'), capabilities: ['answer'] as const };

describe('The card the question was asked from', () => {
  it('reaches the model as one line naming the guide item by its key', () => {
    const context = requestContextSchema.parse({ card: { kind: 'guide', key: 's-card' } });
    const [message] = messagesFor(
      [{ role: 'user', text: '「학생증(S-CARD) 발급받기」(가이드)에 대해: 금융 학생증 뭐 챙겨가?' }],
      { ...asker, context },
    );

    expect(cardLines(context.card)).toEqual(['[Card: guide s-card]']);
    expect(message?.content).toContain('[Card: guide s-card]');
  });

  it('adds nothing for an app that sends no card', () => {
    const context = requestContextSchema.parse({});
    const text = '「천원의 식사 이용하기」(가이드)에 대해: 주말에도 해?';
    const [message] = messagesFor([{ role: 'user', text }], { ...asker, context });

    expect(context.card).toBeUndefined();
    expect(message?.content).toBe(text);
  });

  it('refuses a card of a kind the server does not know', () => {
    expect(requestContextSchema.safeParse({ card: { kind: 'study', key: '관정관' } }).success).toBe(false);
  });
});

describe('getTutorial finding one item', () => {
  it('by its key', async () => {
    expect((await read({ questKey: 'counseling-center' })).quests.map(({ key }) => key)).toEqual(['counseling-center']);
  });

  it('by its exact title, and opens that item', async () => {
    const context = contextOf();
    const found = await read({ title: '천원의 식사 이용하기' }, context);

    expect(found.quests.map(({ key }) => key)).toEqual(['thousand-won-meals']);
    expect(context.presented.guide).toEqual({ questKey: 'thousand-won-meals' });
  });

  it('by a part of its title, or one cut with "…"', async () => {
    expect((await read({ title: '천원의 식사' })).quests.map(({ key }) => key)).toEqual(['thousand-won-meals']);
    expect((await read({ title: '대학생활문화원 상담 알…' })).quests.map(({ key }) => key)).toEqual([
      'counseling-center',
    ]);
    expect((await read({ title: '두레문예관 연습실 예약' })).quests.map(({ key }) => key)).toEqual([
      'dure-practice-room',
    ]);
  });

  it('answers none with every item by key, title and category when nothing fits', async () => {
    const found = await read({ title: '기숙사 입사하기' });

    expect(found.result).toBe('none');
    expect(found.quests).toHaveLength(content.quests.length);
    expect(found.quests[0]).toEqual({ key: 's-card', title: '학생증(S-CARD) 발급받기', category: '생활' });
  });

  it('answers none with the items that fit when the words fit several', async () => {
    const found = await read({ title: '셔틀' });

    expect(found.result).toBe('none');
    expect(found.quests.map(({ key }) => key)).toEqual(['admin-shuttle', 'night-shuttle']);
  });
});

describe("getTutorial's one item", () => {
  it("gives the 학생증's kinds with their steps, chips, places by name and sites, its hours and category", async () => {
    const [sCard] = (await read({ questKey: 's-card' })).quests;
    const json = JSON.stringify(sCard);

    expect(sCard).toMatchObject({
      category: '생활',
      places: [
        { place: '67', name: 'NH농협두레문예관', floor: 2 },
        { place: '4', name: '신양인문학술정보관' },
      ],
      visit: {
        note: expect.any(String) as unknown,
        hours: [{ days: expect.any(Array) as unknown, open: ['09:00-17:50'] }],
      },
      guide: {
        kinds: [
          expect.objectContaining({ label: '일반', title: '일반 학생증' }),
          expect.objectContaining({
            label: '금융',
            steps: expect.arrayContaining([
              expect.objectContaining({
                title: '은행에서 발급',
                place: { place: '4', name: '신양인문학술정보관' },
                name: '우리은행',
                chips: ['신분증', '교환학생은 불가'],
              }),
            ]) as unknown,
          }),
        ],
      },
    });
    expect(json).toContain('S-CARD 분실신고');
    expect(json).toContain('https://my.snu.ac.kr');
    for (const gone of ['"icon"', '"tab"', '길찾기', 'completion', 'condition']) {
      expect(json).not.toContain(gone);
    }
  });

  it("gives the 상담 item's every place with its phones, the 인권센터 and the colleges' rooms", async () => {
    const [counseling] = (await read({ questKey: 'counseling-center' })).quests;
    const json = JSON.stringify(counseling);

    expect(counseling).toMatchObject({ category: '건강', places: [{ place: '63', name: '학생회관', floor: 5 }] });
    for (const shown of ['인권센터', '성희롱·성폭력 02-880-2424', '02-880-5501', '공감', '02-880-1716', '자우리']) {
      expect(json).toContain(shown);
    }
    expect(json).toContain('{"place":"153","name":"우정원"}');
  });
});

describe("getTutorial's facts", () => {
  it("gives each fact's source as words, not percent-encoded (PR 934's review)", async () => {
    const json = JSON.stringify((await read({ questKey: 'thousand-won-meals' })).quests);

    expect(json).toContain('"source":"https://student.snu.ac.kr/대학생활/식생활/천원의식샤/"');
  });
});

describe("getTutorial's size", () => {
  it('stays compact: the largest item under 4,000 characters', async () => {
    const sizes = await Promise.all(
      content.quests.map(async ({ key }) => JSON.stringify(await read({ questKey: key })).length),
    );

    expect(Math.max(...sizes)).toBeLessThan(4000);
  });
});

describe('getTutorial without an item', () => {
  it('gives the short list only: key, title, category and line, none of the bodies', async () => {
    const context = contextOf();
    const found = await read({}, context);

    expect(found.quests).toHaveLength(content.quests.length);
    for (const quest of found.quests) {
      expect(Object.keys(quest).toSorted()).toEqual(['brief', 'category', 'key', 'title']);
    }
    expect(JSON.stringify(found).length).toBeLessThan(2000);
    expect(context.presented.guide).toEqual({ questKey: null });
  });
});

describe('What the model reads of a card', () => {
  it('has one rule for the 「name」(kind) form of every kind, the guide among them', () => {
    expect(CARD_CONTEXT_RULE).toContain('「name」(kind)에 대해:');
    for (const word of ['공부공간', '식당', '행사', '파티', '정류장', '건물', '가이드: getTutorial']) {
      expect(CARD_CONTEXT_RULE).toContain(word);
    }
  });

  it('tells apart the items that share words, keeps the answer short, and takes what changes from the live tools', () => {
    for (const rule of [
      'call getTutorial with that key, or with title when no line gives the key',
      'admin-shuttle, night-shuttle',
      'thousand-won-meals, health-clinic, counseling-center',
      'in one or two short sentences',
      'list its steps, as a short list, only when the User asks how to do it',
      'from getMenus',
      'from the library tools',
      '확인되지 않아요',
    ]) {
      expect(TUTORIAL_RULES).toContain(rule);
    }
  });

  it("never asks for the links with every answer, which the rule on the link forbids (PR 934's review)", () => {
    expect(TUTORIAL_RULES).not.toContain('citing its places and links');
    expect(TUTORIAL_RULES).toContain('its link only when what was asked is not there');
    expect(CARD_CONTEXT_RULE).toContain('then answer the question as the rules say for what is asked');
  });

  it("gives a how-to question's steps as a short list in both the rule on length and the guide's (PR 942's review)", async () => {
    const { instructions } = chatAssistant(await chatServicesWithoutData());

    expect(instructions).toContain('when the User asks how to do something, give its steps as a short list instead');
    expect(TUTORIAL_RULES).toContain('list its steps, as a short list, only when the User asks how to do it');
  });

  it("is in the prompt, with getTutorial's title and no fixed list of items", async () => {
    const services = await chatServicesWithoutData();
    for (const options of [undefined, { drawsAnswers: true }]) {
      const { instructions, tools } = chatAssistant(services, options);

      expect(instructions).toContain(CARD_CONTEXT_RULE);
      expect(instructions).toContain(
        'When a tool returns a long text, such as a guide item, a notice or a menu, answer only what was asked, in one or two short sentences, and never retell the rest',
      );
      expect(tools.getTutorial?.description).toContain('its title');
      expect(tools.getTutorial?.description).not.toContain('행정관 셔틀');
    }
  });
});
