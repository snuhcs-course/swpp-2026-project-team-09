/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readExample, travel } from './events-example.js';
import { MealPlanStage } from './meal-plan.js';
import { answerIn, EVENTS_APP } from './plan-answers.js';

// "301동 근처 탁구 6명 승인제로 모집해 줘": planNewQuest takes the number and the Join Policy the User said, the new 파티
// answer carries them in its input, which the recalculation and POST /plans read, and the model is told them.

const stage = new MealPlanStage(travel);

beforeAll(async () => {
  await readExample();
  await stage.start();
});

afterAll(() => stage.stop());

describe('A new 파티 with the number and the Join Policy said', () => {
  it('carries them in its input and tells the model', async () => {
    const date = '2089-05-05';
    await stage.asking(date, '16:45');
    const place = await stage.numbered('301');

    const response = await stage.send(
      [
        { tool: 'resolvePlace', input: { words: '301동' } },
        {
          tool: 'planNewQuest',
          input: { date, title: '탁구', placeId: place.id, time: '19:00', capacity: 6, joinPolicy: 'approval' },
        },
        { text: '…' },
      ],
      EVENTS_APP,
      '저녁 7시 301동 근처 탁구 6명 승인제로 모집해 줘',
    );

    expect(answerIn(response.body).input).toMatchObject({ kind: 'new-quest', capacity: 6, joinPolicy: 'approval' });
    expect(stage.model.toolResults()[1]).toMatchObject({ plan: { capacity: 6, join: 'approval' } });
  });

  it('unsaid, carries neither, and is posted for 4, open', async () => {
    const date = '2089-05-12';
    await stage.asking(date, '16:45');
    const place = await stage.numbered('301');

    const response = await stage.send(
      [
        { tool: 'resolvePlace', input: { words: '301동' } },
        { tool: 'planNewQuest', input: { date, title: '탁구', placeId: place.id, time: '19:00' } },
        { text: '…' },
      ],
      EVENTS_APP,
      '저녁 7시 301동 근처 탁구',
    );

    expect(answerIn(response.body).input).not.toHaveProperty('capacity');
    expect(stage.model.toolResults()[1]).toMatchObject({ plan: { capacity: 4, join: 'open' } });
  });
});
