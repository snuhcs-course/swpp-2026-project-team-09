/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { type GlobalEvent, type PrismaClient } from '../src/generated/prisma/client.js';
import { readExample, travel } from './events-example.js';
import { MealPlanStage } from './meal-plan.js';
import { connectToDatabase, storeEvent } from './quests.js';
import { type Step } from './scripted-model.js';

// The events of today asked for once every one of them is over ("오늘 행사 뭐 있어?" at 21:00): as a meal over for
// today (P05 ticket 80), no plan is drawn, the answer on screen of the same request leaves, and the reply offers 내일로
// beside its sentence, by the same function. A day with no event at all, or one with an event still on, answers as
// before.

const stage = new MealPlanStage(travel);
let prisma: PrismaClient;
const stored: string[] = [];

beforeAll(async () => {
  await readExample();
  await stage.start();
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.globalEvent.deleteMany({ where: { id: { in: stored } } });
  await prisma.$disconnect();
  await stage.stop();
});

const EVENTS_APP = { clientCapabilities: ['library', 'answer', 'events', 'meet'] };
const ASKED = '오늘 행사 뭐 있어?';

const replySchema = z.object({
  text: z.string(),
  answer: z.custom<AnswerReply | null>(),
  offers: z.array(z.object({ kind: z.string(), label: z.string(), text: z.string() })).optional(),
});

async function eventAt(date: string, title: string, [start, end]: [string, string]): Promise<GlobalEvent> {
  const { latitude, longitude } = await stage.numbered('73');
  const event = await storeEvent(prisma, {
    title,
    startsAt: new Date(`${date}T${start}:00+09:00`),
    endsAt: new Date(`${date}T${end}:00+09:00`),
    place: '문화관',
    latitude,
    longitude,
  });
  stored.push(event.id);
  return event;
}

const planEvents = (date: string): Step => ({ tool: 'planEvents', input: { date } });

describe('The events of today asked for when every one is over', () => {
  it('draw no plan and offer 내일로 beside the sentence, as a meal over for today does', async () => {
    const date = '2089-02-04';
    await stage.asking(date, '21:00');
    await eventAt(date, '채용박람회', ['10:00', '17:00']);
    await eventAt(date, '동아리 공연', ['18:00', '20:00']);

    const response = await stage.send(
      [planEvents(date), { text: '오늘 행사는 지났어요. 내일로 볼까요?' }],
      EVENTS_APP,
      ASKED,
    );

    const reply = replySchema.parse(response.body);
    expect(reply.answer).toBeNull();
    expect(reply.offers).toEqual([{ kind: 'ask', label: '내일로', text: '내일 행사 보여 줘' }]);
    expect(stage.model.toolResults()[0]).toMatchObject({ result: 'none' });
    expect(JSON.stringify(stage.model.toolResults()[0])).toContain('오늘 행사는 지났어요. 내일로 볼까요?');
  });
});

describe('The events of today asked for after the hours of an exhibition of weeks', () => {
  it('draw no plan and offer 내일로, as every event of today is over', async () => {
    const date = '2089-02-25';
    await stage.asking(date, '23:00');
    const { latitude, longitude } = await stage.numbered('73');
    const exhibition = await storeEvent(prisma, {
      title: '여름 사진전',
      startsAt: new Date('2089-02-24T10:00:00+09:00'),
      endsAt: new Date('2089-02-26T18:00:00+09:00'),
      place: '문화관',
      latitude,
      longitude,
    });
    stored.push(exhibition.id);

    const response = await stage.send([planEvents(date), { text: '…' }], EVENTS_APP, ASKED);

    const reply = replySchema.parse(response.body);
    expect(reply.answer).toBeNull();
    expect(reply.offers).toEqual([{ kind: 'ask', label: '내일로', text: '내일 행사 보여 줘' }]);
  });
});

describe('The events of today asked for', () => {
  it('on a day with no event at all answer no plan, with no button', async () => {
    const date = '2089-02-11';
    await stage.asking(date, '21:00');

    const response = await stage.send([planEvents(date), { text: '…' }], EVENTS_APP, ASKED);

    const reply = replySchema.parse(response.body);
    expect(reply.offers).toBeUndefined();
    expect(reply.answer?.noPlan?.reason).toBe('no-fit');
  });

  it('with one still on, plan it', async () => {
    const date = '2089-02-18';
    await stage.asking(date, '21:00');
    await eventAt(date, '채용박람회', ['10:00', '17:00']);
    await eventAt(date, '야간 상영회', ['20:00', '23:00']);

    const response = await stage.send([planEvents(date), { text: '…' }], EVENTS_APP, ASKED);

    const reply = replySchema.parse(response.body);
    expect(reply.offers).toBeUndefined();
    expect(reply.answer?.plans.map(({ title }) => title)).toEqual(['야간 상영회']);
  });
});
