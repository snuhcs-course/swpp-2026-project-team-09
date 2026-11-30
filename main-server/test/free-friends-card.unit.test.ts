/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Presented } from '../src/assistant/feature.js';
import { type Tool, type ToolContext } from '../src/assistant/feature.js';
import { freeFriendsCardOf, withFreeFriendsCard } from '../src/assistant/gathering/free-friends-card.js';
import { z } from 'zod';
import { wordsOnEmptyAnswer } from '../src/assistant/run-reply.js';
import { saidText, wordlessText } from '../src/assistant/wordless-reply.js';
import { freeFriendsInput } from '../src/assistant/gathering/free-friends-card.js';
import { answerOf, me, minsu } from './meal-answers.js';
import { contextWith } from './steps-fixtures.js';
import { readWorld } from './worked-example.js';

// "오늘 저녁에 누구 돼?" shows the time card of a meal with no plan beside the model's words (P05 ticket 113; the user,
// 2026-11-30: "현재 텍스트는 유지하고 시간 카드만 띄우면 되잖아"). Partitions: the card itself; the words beside it, with
// a walk in them and without; a reply with no words; a meal answer with no plan of its own, unchanged. Expected values:
// the stored lunch with 민수, worked by hand.

beforeAll(() => readWorld());

// A meal answer with no Restaurant at all: its band is the card.
const card = (): ReturnType<typeof freeFriendsCardOf> =>
  freeFriendsCardOf(answerOf([me(), minsu()], { candidates: [] }));

const presented = (answer: Presented['answer']): Presented => ({
  cards: [],
  mapButtons: [],
  proposal: null,
  answer,
  lookup: null,
  refusal: null,
});

describe('The card of "누구 돼?"', () => {
  it('has the band of a meal with no plan, and no plan, Restaurant or line for the map or the card to draw', () => {
    const answer = card();

    expect(answer.plans).toEqual([]);
    expect(answer.dropped).toEqual([]);
    expect(answer.closed).toEqual([]);
    expect(answer.noPlan).toMatchObject({ reason: 'no-fit', lines: [] });
    expect(answer.noPlan?.band?.lanes[0]?.name).toBe('나');
  });
});

describe('The words beside it', () => {
  it('stay exactly as the model wrote them, a walk among them too', () => {
    const words = '저녁에 민수, 지은이 돼요. 민수는 302동에서 도보 3분이에요.';

    expect(saidText(words, presented(card()))).toBe(words);
  });

  it('are never replaced by a plan’s sentence: a reply with no words gets the fixed sentence', () => {
    expect(wordlessText(presented(card()))).toBe('아래에서 확인해 보세요.');
  });
});

describe('A meal answer with no plan of its own', () => {
  it('keeps its own reason and lines', () => {
    const answer = answerOf([me(), minsu()], { candidates: [] });

    expect(answer.noPlan?.lines.length).toBeGreaterThan(0);
    expect(answer.noPlan?.reason).not.toBe(undefined);
  });
});

// The tool as it is, with the card beside its answer for an app that draws answers when it found someone for a meal.
const tool = (result: object): Tool => ({ description: '', input: z.object({}), run: () => Promise.resolve(result) });

// The steps' context, its own drawing kept to be read after.
const contextOf = (): ToolContext => contextWith({});

describe('findFreeFriends with its card', () => {
  it('answers what the tool answers, and presents the card when someone is free for the meal', async () => {
    const context = contextOf();
    const found = { result: 'found', friends: [] };
    const wrapped = withFreeFriendsCard(tool(found), () => Promise.resolve(card()));

    expect(await wrapped.run({ date: '2026-11-17', meal: 'dinner' }, context)).toBe(found);
    expect(context.presented.answer?.plans).toEqual([]);
  });

  it('presents nothing for an answer of none, a window with no meal, or an app that draws no answers', async () => {
    const context = contextOf();
    const none = { result: 'none', reason: '…' };

    await withFreeFriendsCard(tool(none), () => Promise.resolve(card())).run(
      { date: '2026-11-17', meal: 'dinner' },
      context,
    );
    await withFreeFriendsCard(tool({ result: 'found' }), () => Promise.resolve(card())).run(
      { date: '2026-11-17', window: { from: '18:00', to: '19:00' } },
      context,
    );
    const bare = tool({ result: 'found' });

    expect(context.presented.answer).toBeNull();
    expect(withFreeFriendsCard(bare)).toBe(bare);
  });
});

// PR 897's review: with no plan and no line, the app drew neither the card's words nor the model's, and "누구 돼?" showed
// the time card over an empty sheet. An answer with nothing to read carries the model's words as its one line.
describe('An answer with nothing to read', () => {
  const words = '저녁에 민수, 지은이 돼요.';

  it('carries the model’s words as its one line', () => {
    const shown = wordsOnEmptyAnswer(presented(card()), words);

    expect(shown.answer?.noPlan?.lines).toEqual([[{ text: words, strong: false }]]);
  });

  it('keeps its own lines when it has some, and a reply with no answer is as it was', () => {
    const own = answerOf([me(), minsu()], { candidates: [] });

    expect(wordsOnEmptyAnswer(presented(own), words).answer?.noPlan?.lines).toEqual(own.noPlan?.lines);
    expect(wordsOnEmptyAnswer(presented(null), words).answer).toBeNull();
  });
});

// PR 897's review: the card took the place of what another tool had drawn, or of the meal plan on screen. It is
// presented only when the run has drawn nothing and no meal plan is on screen, and a card that fails leaves the tool's
// answer as it was. Partitions: a plan drawn earlier in the run; a meal plan on screen; a card that throws.
describe('The card beside what is already drawn', () => {
  const found = { result: 'found', friends: [] };
  const asked = { date: '2026-11-17', meal: 'dinner' };

  it('leaves an answer drawn earlier in the run in its place', async () => {
    const context = contextOf();
    const earlier = answerOf([me(), minsu()], {});
    context.presented.answer = earlier;

    await withFreeFriendsCard(tool(found), () => Promise.resolve(card())).run(asked, context);

    expect(context.presented.answer).toBe(earlier);
  });

  it('leaves the meal plan on screen in its place', async () => {
    const context = contextWith({ conditions: freeFriendsInput('me', '2026-11-17', 'dinner') });

    await withFreeFriendsCard(tool(found), () => Promise.resolve(card())).run(asked, context);

    expect(context.presented.answer).toBeNull();
  });

  it('answers what the tool answered when the card fails', async () => {
    const context = contextOf();

    const result = await withFreeFriendsCard(tool(found), () => Promise.reject(new Error('down'))).run(asked, context);

    expect(result).toBe(found);
    expect(context.presented.answer).toBeNull();
  });
});
