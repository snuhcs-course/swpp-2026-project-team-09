/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type AnswerReply, type PlanInput } from '../src/assistant/dto/answer.dto.js';
import { requestKey } from '../src/assistant/presented.js';
import { readExample, travel } from './events-example.js';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { MealPlanStage } from './meal-plan.js';
import request from 'supertest';
import { connectToDatabase, joinQuest, storeEvent } from './quests.js';
import { partyFor, stranger } from './recruiting-parties.js';
import { withAccessToken } from './sign-in.js';
import { type Step } from './scripted-model.js';

// A search for events or 파티 that finds none that fit ("공연 있어?" with no 공연, "배드민턴 칠 사람" with no party) still
// plans, with no ids, so the reply draws that request's answer with no plan in the place of the one on screen, as a
// meal that finds none does (the fault of 2026-11-26: the old plan stayed under the "none" sentence). The answer of
// another request on screen, such as a meal's, stays.

const stage = new MealPlanStage(travel);

let prisma: PrismaClient;
const stored: string[] = [];

beforeAll(async () => {
  await readExample();
  await stage.start();
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.quest.deleteMany({ where: { globalEventId: { in: stored } } });
  await prisma.globalEvent.deleteMany({ where: { id: { in: stored } } });
  await prisma.$disconnect();
  await stage.stop();
});

const FRAMED_APP = ['library', 'answer', 'events', 'meet', 'answers'];

const replySchema = z.object({
  text: z.string(),
  answer: z.custom<AnswerReply | null>(),
  answers: z.custom<AnswerReply[]>().optional(),
  withdrawn: z.array(z.string()).optional(),
  clears: z.literal(true).optional(),
});

const linesOf = (answer: AnswerReply | null | undefined): string[] =>
  (answer?.noPlan?.lines ?? []).map((line) => line.map(({ text }) => text).join(''));

async function askedOver(onScreen: PlanInput, steps: Step[], text: string): Promise<z.infer<typeof replySchema>> {
  const response = await stage.send(
    steps,
    {
      clientCapabilities: FRAMED_APP,
      context: { conditions: onScreen, answers: [onScreen] },
    },
    text,
  );
  expect(response.status).toBe(200);
  return replySchema.parse(response.body);
}

describe('A search for events that finds none that fit', () => {
  it('draws the day’s events answer with no plan, in the place of the events answer on screen', async () => {
    const date = '2089-06-02';
    await stage.asking(date, '10:00');
    const shown: PlanInput = { kind: 'events', date, eventIds: null };

    const reply = await askedOver(
      shown,
      [
        { tool: 'searchGlobalEvents', input: { from: date, to: date, words: ['오페라'] } },
        { tool: 'planEvents', input: { date, eventIds: [] } },
        { text: '오늘은 오페라가 없어요.' },
      ],
      '오페라 있어?',
    );

    expect(reply.answer?.input).toEqual({ ...shown, eventIds: [] });
    expect(reply.answers?.map(({ key }) => key)).toEqual([requestKey(shown)]);
    expect(reply.answer?.plans).toEqual([]);
    expect(linesOf(reply.answer)).toEqual(['찾는 행사가 없어요']);
  });
});

// "배드민턴 칠 사람" with no badminton 파티: the search, planQuests with none, and the sentence.
const NO_PARTY: Step[] = [
  { tool: 'searchRecruitingQuests', input: { words: ['배드민턴'] } },
  { tool: 'planQuests', input: { questIds: [], activity: '배드민턴' } },
  { text: '갈 수 있는 배드민턴 파티가 없어요.' },
];

describe('A search for 파티 that finds none that fit', () => {
  it('draws the 파티 answer with no plan, in the place of the 파티 answer on screen', async () => {
    await stage.asking('2089-06-09', '10:00');
    const shown: PlanInput = {
      kind: 'quests',
      globalEventId: null,
      questIds: ['9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'],
    };

    const reply = await askedOver(shown, NO_PARTY, '배드민턴 칠 사람');

    expect(reply.answers?.map(({ key }) => key)).toEqual([requestKey(shown)]);
    expect(reply.answer?.plans).toEqual([]);
    expect(linesOf(reply.answer)).toEqual(['갈 수 있는 배드민턴 파티가 없어요']);
    expect(reply.answer?.noPlan?.recruit).toEqual({ title: '배드민턴' });
    // PR 828's review: the model is told the app's line, so that its sentence agrees with it.
    expect(JSON.stringify(stage.model.toolResults()[1])).toContain('갈 수 있는 배드민턴 파티가 없어요');
  });

  it('leaves a meal answer on screen, which is another request', async () => {
    const date = '2089-06-16';
    await stage.asking(date, '10:00');
    const lunch: PlanInput = {
      kind: 'meal',
      date,
      meal: 'lunch',
      people: [{ userId: stage.asker.id, constraints: [] }],
      window: { from: null, until: null },
      placeId: null,
    };

    const reply = await askedOver(lunch, NO_PARTY, '배드민턴 칠 사람');

    expect(reply.withdrawn ?? []).not.toContain(requestKey(lunch));
    expect(reply.clears).toBeUndefined();
    expect(reply.answers?.map(({ input }) => input.kind)).toEqual(['quests']);
  });
});

describe('A search for the 파티 of an event that finds none', () => {
  it('offers to recruit for the event with the new 파티’s input, on the event’s day', async () => {
    const date = '2089-06-23';
    await stage.asking(date, '10:00');
    const { latitude, longitude } = await stage.numbered('73');
    const event = await storeEvent(prisma, {
      title: '채용박람회',
      startsAt: new Date(`${date}T13:00:00+09:00`),
      endsAt: new Date(`${date}T17:00:00+09:00`),
      place: '문화관',
      latitude,
      longitude,
    });
    stored.push(event.id);
    const shown: PlanInput = { kind: 'quests', globalEventId: event.id, questIds: null };

    const reply = await askedOver(
      shown,
      [{ tool: 'planQuests', input: { globalEventId: event.id } }, { text: '채용박람회에 같이 갈 파티가 없어요.' }],
      '채용박람회 같이 갈 사람 있어?',
    );

    expect(reply.answer?.noPlan?.recruit).toEqual({
      title: '채용박람회',
      input: {
        kind: 'new-quest',
        date,
        globalEventId: event.id,
        title: null,
        placeId: null,
        time: null,
        people: [{ userId: stage.asker.id, constraints: [] }],
      },
    });
  });
});

describe('A search for the 파티 of an event whose only 파티 is full', () => {
  it('drops it as full, answers no plan, and offers to recruit for the event', async () => {
    const date = '2089-06-30';
    await stage.asking(date, '10:00');
    const { latitude, longitude } = await stage.numbered('73');
    const event = await storeEvent(prisma, {
      title: '채용박람회',
      startsAt: new Date(`${date}T13:00:00+09:00`),
      endsAt: new Date(`${date}T17:00:00+09:00`),
      place: '문화관',
      latitude,
      longitude,
    });
    stored.push(event.id);
    const leader = await stranger(stage, '아홉');
    const full = await partyFor(stage, event, { leader, title: '박람회 둘이 돌아요', meets: [date, '14:30', '73'] });
    await withAccessToken(request(stage.app.getHttpServer()).patch(`/quests/${full}`), leader.accessToken)
      .send({ capacity: 2 })
      .expect(200);
    await joinQuest(stage.app, await stranger(stage, '열'), full).expect(201);
    const shown: PlanInput = { kind: 'quests', globalEventId: event.id, questIds: null };

    const reply = await askedOver(
      shown,
      [{ tool: 'planQuests', input: { globalEventId: event.id } }, { text: '자리가 남은 파티가 없어요.' }],
      '채용박람회 같이 갈 사람 있어?',
    );

    expect(reply.answer?.plans).toEqual([]);
    expect(reply.answer?.dropped).toMatchObject([
      { title: '박람회 둘이 돌아요', reason: '14:30 파티 · 자리가 다 찼어요' },
    ]);
    expect(linesOf(reply.answer)).toEqual(['자리가 남은 파티가 없어요']);
    expect(reply.answer?.noPlan?.recruit?.input).toMatchObject({ kind: 'new-quest', globalEventId: event.id });
  });
});
