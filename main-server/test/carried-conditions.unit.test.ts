/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { CARRIED_RULE, carriedWindow } from '../src/assistant/carried-conditions.js';
import { contextLines } from '../src/assistant/context-lines.js';
import { MEET_RULES } from '../src/assistant/gathering/meet-tools.js';
import { PLAN_RULES } from '../src/assistant/gathering/plan-rules.js';
import { STUDY_PLAN_RULES } from '../src/assistant/lookup/study-plan-tools.js';
import { type MealInput, NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';

// What the User set on the time card of the answer on screen goes with their next message (P05 ticket 113; the user,
// 2026-11-30: "같이를 선택한 후에 저녁이라고 이어서 말하면 내가 선택한게 이어지려나?"). Partitions: a Friend chosen on the
// card, then a new request; a window set on the card by hand, given again, given changed, and on another day or kind; a
// new conversation with no plan on screen. The model's following of the rule is not run here (no evals today).

const ME = 'a0000000-0000-4000-8000-000000000001';
const MINSU = 'a0000000-0000-4000-8000-000000000002';

const dinner = (window: MealInput['window'], friends: string[] = []): MealInput => ({
  kind: 'meal',
  date: '2026-11-30',
  meal: 'dinner',
  people: [ME, ...friends].map((userId) => ({ userId, constraints: [] })),
  window,
  placeId: null,
});

describe('The people chosen on the card', () => {
  it('are in the line the next message is read with', () => {
    const [line] = contextLines({ ...NO_CONTEXT, conditions: dinner({ from: null, until: null }, [MINSU]) });

    expect(line).toContain(`"friendIds":["${MINSU}"]`);
  });

  it('are kept for a new request by one rule, in every planner’s rules', () => {
    for (const rules of [PLAN_RULES, MEET_RULES, STUDY_PLAN_RULES]) {
      expect(rules).toContain(CARRIED_RULE);
    }
    expect(CARRIED_RULE).toContain('혼자 drops the Friends');
  });

  it('are none in a new conversation, which has no plan on screen', () => {
    expect(contextLines({ ...NO_CONTEXT, conditions: null })).toEqual([]);
  });
});

describe('A window set on the card by hand', () => {
  const shown = dinner({ from: null, until: '19:10', byHand: true });

  it('keeps its mark when the model gives it again as the plan on screen has it', () => {
    expect(carriedWindow({ from: null, until: '19:10' }, shown, { kind: 'meal', date: '2026-11-30' })).toEqual({
      from: null,
      until: '19:10',
      byHand: true,
    });
  });

  it('is the User’s words once changed, on another day, or with nothing on screen', () => {
    const at = { kind: 'meal' as const, date: '2026-11-30' };

    expect(carriedWindow({ from: null, until: '19:30' }, shown, at)).toEqual({ from: null, until: '19:30' });
    expect(carriedWindow({ from: null, until: '19:10' }, shown, { ...at, date: '2026-12-01' })).toEqual({
      from: null,
      until: '19:10',
    });
    expect(carriedWindow({ from: null, until: '19:10' }, null, at)).toEqual({ from: null, until: '19:10' });
  });
});

// PR 899's review: lunch and dinner are one kind and day, so a dinner asked after a lunch set 12:10–13:00 on the card
// was told to keep the lunch's times, and took its mark too. The window is kept for the same meal only, and only a
// window set on the card by hand, which the line now marks; the Friends go on to the other meal.
describe('A window carried to another meal', () => {
  const lunch: MealInput = { ...dinner({ from: '12:10', until: '13:00', byHand: true }, [MINSU]), meal: 'lunch' };

  it('keeps no mark for a dinner after a lunch, though the model gave the lunch’s times', () => {
    const at = { kind: 'meal' as const, date: '2026-11-30', meal: 'dinner' as const };

    expect(carriedWindow({ from: '12:10', until: '13:00' }, lunch, at)).toEqual({ from: '12:10', until: '13:00' });
  });

  it('is said by the rule: the times for the same meal only, the Friends for any', () => {
    expect(CARRIED_RULE).toContain('same meal');
    expect(CARRIED_RULE).toContain('byHand');
  });
});

describe('The line of the plan on screen', () => {
  it('marks a window set on the card by hand, and only that one', () => {
    const [marked] = contextLines({ ...NO_CONTEXT, conditions: dinner({ from: null, until: '19:10', byHand: true }) });
    const [said] = contextLines({ ...NO_CONTEXT, conditions: dinner({ from: '18:00', until: null }) });

    expect(marked).toContain('"byHand":true');
    expect(said).not.toContain('byHand');
  });
});

// PR 899's review: the meal rules said a meal with no Friend named plans for the User alone, which the rule above does
// not; they now give way to it.
describe('The meal rules beside it', () => {
  it('give way to the Friends on screen', () => {
    expect(PLAN_RULES).toContain('With no Friend named and none on screen it plans for the User alone.');
  });
});
