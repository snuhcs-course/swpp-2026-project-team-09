/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { readExample, travel } from './events-example.js';
import { MealPlanStage } from './meal-plan.js';
import { connectToDatabase } from './quests.js';
import { jobFairOn } from './recruiting-parties.js';

// A follow-up over the answer of an interest mark weeks ahead (P06 ticket 219), at the Assistant's endpoint with the
// scripted model: planEvents plans the events it names on their own day, and refuses a whole day past a week. The test
// stands on a Friday of March 2089 and plans a Friday of April 2089 that no other file's events are on.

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

const EVENTS_APP = { clientCapabilities: ['library', 'answer', 'events'] };
const replySchema = z.object({ answer: z.custom<AnswerReply | null>() });

describe('planEvents four weeks ahead', () => {
  it('plans the events it names, and refuses the events of the whole day', async () => {
    const date = '2089-04-01';
    await stage.asking('2089-03-04', '13:50');
    const fair = await jobFairOn(stage, prisma, date);
    stored.push(fair.id);

    const named = await stage.send(
      [
        { tool: 'searchGlobalEvents', input: { from: date, to: date, words: ['채용'] } },
        { tool: 'planEvents', input: { date, eventIds: [fair.id] } },
        { text: '…' },
      ],
      EVENTS_APP,
      '그날 채용박람회 갈래',
    );
    const whole = await stage.send(
      [{ tool: 'planEvents', input: { date } }, { text: '…' }],
      EVENTS_APP,
      '그날 볼 만한 거 있어?',
    );

    expect(replySchema.parse(named.body).answer?.plans.map(({ id }) => id)).toEqual([fair.id]);
    expect(replySchema.parse(whole.body).answer).toBeNull();
  });
});
