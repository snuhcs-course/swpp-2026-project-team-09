/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Plan } from '@/api/assistant-types';
import type { BetterPlan, MakePlanQuest, PlanQuest } from '@/api/plan-quest-types';
import type { Person, Quest } from '@/api/types';
import { BETTER_PLAN } from './data/better-plan';
import { CHANGED_PLAN_QUEST } from './data/changed-plan-quest';
import { ME } from './data/frame';
import { EVENTS_ANSWER } from './data/events-answer';
import { PLAN_QUEST } from './data/plan-quest';
import { MEAL_ANSWER_ALONE } from './data/meal-answers';
import { STUDY_PLAN_ANSWER } from './data/study-plan-answer';
import { takenAloneOf } from './data/taken-alone';
import { mealTakenAloneOf } from './data/taken-alone-meal';
import { studyAloneInput } from '@/features/assistant/plan-input';

// The Quests the mock made, which its list of Quests holds after its own, as the main server lists the Quests the
// User holds. Empty at each start.
let made: Quest[] = [];

// The stored reply's Quest as the main server makes it for the mock's User: the asker, who leads it, is its one Holder,
// and is accepted among its `members`, is the mock's User.
function madeByMe(quest: Quest): Quest {
  const asker = quest.leader?.id;
  const me = (person: Person): Person => (person.id === asker ? { ...ME } : person);
  return {
    ...quest,
    leader: { ...ME },
    holders: quest.holders.map(me),
    members: quest.members?.map((member) => ({ ...member, user: me(member.user) })),
  };
}

// A Plan made into a Quest without a main server: the mock does not calculate, so it answers with the stored copy of
// the main server's real reply, whatever Plan it is given, and lists that Quest among the User's from then on.
// An events Plan of the stored answer, or a meal's or a study place's Plan for the User alone, is taken alone, as the
// main server takes it, and listed in place of the party.
export function mockPlanQuest(making?: MakePlanQuest): PlanQuest {
  const plan = making?.input.kind === 'events' ? EVENTS_ANSWER.plans.find(({ id }) => id === making.planId) : undefined;
  if (plan !== undefined) {
    const taken = takenAloneOf(plan, { ...ME });
    made = [taken.quest];
    return taken;
  }
  const meal = aloneMeal(making);
  if (meal !== undefined) {
    const taken = mealTakenAloneOf(meal, { ...ME });
    made = [taken.quest];
    return taken;
  }
  const study = aloneStudy(making);
  if (study !== undefined) {
    const taken = mealTakenAloneOf(study, { ...ME }, '공부해요');
    made = [taken.quest];
    return taken;
  }
  made = [madeByMe(PLAN_QUEST.quest)];
  return PLAN_QUEST;
}

// A meal's Plan of the stored answer for the User alone, by its id.
function aloneMeal(making?: MakePlanQuest): Plan | undefined {
  if (making?.input.kind !== 'meal' || making.input.people.length !== 1) {
    return undefined;
  }
  return MEAL_ANSWER_ALONE.plans.find(({ id }) => id === making.planId);
}

// A study place of the stored study answer for the User alone, by its id (P10 ticket 19).
function aloneStudy(making?: MakePlanQuest): Plan | undefined {
  if (making === undefined || !studyAloneInput(making.input)) {
    return undefined;
  }
  return STUDY_PLAN_ANSWER.plans.find(({ id }) => id === making.planId);
}

// "다시 고르기": a Quest the mock made ends.
export function forgetMadeQuest(questId: string): void {
  made = made.filter(({ id }) => id !== questId);
}

// A Quest 퀘스트 만들기 made, which its room then opens (P06 ticket 180) and the lists show.
export function keepMadeQuest(quest: Quest): void {
  made = [...made.filter(({ id }) => id !== quest.id), quest];
}

export function mockMadeQuests(): Quest[] {
  return made;
}

// The Quests the User marked done on the mock (P06 ticket 190), by id.
let doneIds = new Set<string>();

export function markMockDone(questId: string, done: boolean): void {
  const next = new Set(doneIds);
  if (done) {
    next.add(questId);
  } else {
    next.delete(questId);
  }
  doneIds = next;
}

// The mock's Quests as the User reads them, each with the User's mark of done.
export function withMockDone(quests: readonly Quest[]): Quest[] {
  return quests.map((quest) => (doneIds.has(quest.id) ? { ...quest, done: true } : quest));
}

// For the tests: a new start of the app.
export function resetMockPlanQuests(): void {
  made = [];
  doneIds = new Set();
}

// The better Plan after 지은 declined, and the Quest changed to it, from the stored copies of the main server's real
// replies, whatever Quest is asked about.
export function mockBetterPlan(): BetterPlan {
  return BETTER_PLAN;
}

export function mockChangedPlanQuest(): Quest {
  return CHANGED_PLAN_QUEST;
}
