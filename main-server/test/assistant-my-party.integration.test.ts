/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { DAY_RULES } from '../src/assistant/lookup/day-tools.js';
import { MealPlanStage } from './meal-plan.js';
import { partyOf } from './parties.js';
import { ownQuest } from './quests.js';

// "내 파티 일정 알려줘": a Party has no time or place of its own; its Quest has. The model reads, beside what is ahead,
// a line naming the Party the User is in, its Quest's ref and that Quest's next step, so that it shows the step with
// findDay as any Quest of the User's is shown, or says that the User is in no 파티.

const stage = new MealPlanStage();

beforeAll(() => stage.start());

afterAll(() => stage.stop());

const ANSWER_APP = { clientCapabilities: ['library', 'answer', 'events', 'meet'] };

const sentPrompt = (): string => JSON.stringify(stage.model.received()[0]?.prompt);

// A recruiting Quest of the asker's with one step at that time, and the Party opened on it.
async function partyAt(startsAt: string): Promise<string> {
  const questId = await ownQuest(stage.app, stage.asker, {
    title: '배드민턴 한 게임',
    subQuest: { title: '배드민턴', startsAt },
    joinPolicy: 'open',
    capacity: 6,
  });
  await partyOf(stage.app, stage.asker, { questId, title: '배드민턴 파티' });
  return questId;
}

describe('The Party the User is in', () => {
  it('is a line naming it, its Quest’s ref and the Quest’s next step', async () => {
    const date = '2089-10-24';
    await stage.asking(date, '10:30');
    const questId = await partyAt(`${date}T18:00:00+09:00`);

    await stage.send([{ text: '…' }], ANSWER_APP, '내 파티 일정 알려줘');

    expect(sentPrompt()).toContain('[In a 파티: <data label=\\"party.title\\">배드민턴 파티</data>');
    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 18:00 at `);
  });

  it('gives the day of a step not today', async () => {
    await stage.asking('2089-10-31', '10:30');
    const questId = await partyAt('2089-11-12T19:30:00+09:00');

    await stage.send([{ text: '…' }], ANSWER_APP, '우리 파티 언제 만나?');

    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 11/12 19:30 at `);
  });

  it('is no line for a User in no Party', async () => {
    await stage.asking('2089-11-07', '10:30');

    await stage.send([{ text: '…' }], ANSWER_APP, '내 파티 일정 알려줘');

    expect(sentPrompt()).not.toMatch(/\[In a 파티: [^…]/u);
  });
});

describe('The rule of a 파티’s 일정', () => {
  it('sends the question to findDay with the Party’s Quest, and says so when the User is in none', () => {
    const line = DAY_RULES.split('\n').find((each) => each.includes('내 파티 일정'));

    expect(line).toContain('[In a 파티: …]');
    expect(line).toContain('findDay');
    expect(line).toContain('questIds');
  });
});
