/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type Position } from '../../common/geometry.js';
import { type TravelProvider } from '../../travel/travel.js';
import { type AnswerReply, type MealInput } from '../dto/answer.dto.js';
import { type Tool } from '../feature.js';
import { type Drawn } from '../presented.js';
import { presentAnswer } from '../presented.js';
import { type UserDayService } from '../free-time/user-day.service.js';
import { askerDayOf } from '../steps/step-ahead.js';
import { MINUTE_MS } from './gathering.js';
import { gatheringPeopleOf } from './gathering-people.js';
import { mealAnswer, menusOf } from './meal-answer.js';
import { type MissingInputs } from './missing-inputs.js';
import { otherFriendsOf } from './other-friends.js';
import { gatherMeal, withHours } from './unmet-plans.js';
import { type MealPlanService } from './meal-plan.service.js';

// "누구 돼?" (findFreeFriends) shows the time card of a meal with no plan beside the model's words (P05 ticket 113; the
// user, 2026-11-30: "현재 텍스트는 유지하고 시간 카드만 띄우면 되잖아"): the meal's window, the asker's lane and their
// Friends to add by "+ 같이". Nothing new behind it: a Friend chosen asks the meal with them, as on a meal answer.

export type FreeFriendsCard = (
  userId: string,
  input: MealInput,
  at: { now: Date; location: Position | null },
) => Promise<AnswerReply>;

// Only the card: no plan, no Restaurant dropped or closed, and a reason with no lines, so that the map draws nothing of
// it and the model's words stay the answer's only words. None without a band.
export function freeFriendsCardOf(answer: AnswerReply): AnswerReply {
  const band = answer.noPlan?.band;
  return {
    ...answer,
    plans: [],
    dropped: [],
    closed: [],
    noPlan: band === undefined ? null : { reason: 'no-fit', lines: [], band },
  };
}

// The meal asked of findFreeFriends as a meal plan's input. `people` is the asker alone: the Friends are added with
// "+ 같이", none chosen to begin with; it is the one value to change for the free ones to start chosen.
export function freeFriendsInput(
  userId: string,
  date: string,
  meal: 'lunch' | 'dinner',
  window?: { from: string; to: string },
): MealInput {
  return {
    kind: 'meal',
    date,
    meal,
    people: [{ userId, constraints: [] }],
    window: window === undefined ? { from: null, until: null } : { from: window.from, until: window.to },
    placeId: null,
  };
}

// Presents the card for findFreeFriends when the app draws answers and a meal was named.
export async function presentFreeFriendsCard(
  card: FreeFriendsCard | undefined,
  presented: Drawn,
  asked: { userId: string; date: string; meal?: 'lunch' | 'dinner'; window?: { from: string; to: string } },
  at: { now: Date; location: Position | null },
): Promise<void> {
  if (card !== undefined && asked.meal !== undefined) {
    presentAnswer(
      presented,
      await card(asked.userId, freeFriendsInput(asked.userId, asked.date, asked.meal, asked.window), at),
    );
  }
}

const NONE_MISSING: MissingInputs = { locationMissing: null, noClasses: false };

// The card, from the planner's own people and Friends with no Restaurant to gather at.
export async function freeFriendsCard(
  meals: MealPlanService,
  deps: { days: UserDayService; travel: TravelProvider },
  askerId: string,
  input: MealInput,
  at: { now: Date; location: Position | null },
): Promise<AnswerReply> {
  const { friends, others: notInPlan } = await meals.friendsOf(askerId, input);
  const now = new Date(Math.ceil(at.now.getTime() / MINUTE_MS) * MINUTE_MS);
  const [people, others] = await Promise.all([
    meals.peopleOf(askerId, friends, input.date, at.location, askerDayOf(input)),
    otherFriendsOf(notInPlan, input.date, { days: deps.days, travel: deps.travel }),
  ]);
  const persons = gatheringPeopleOf(people, friends, input, {
    now,
    placeIdAt: (position) => meals.placeIdAt(position),
  });
  const { places, ...served } = withHours(input, [], []);
  const answer = mealAnswer({
    input,
    people,
    now,
    others,
    ...gatherMeal(persons, places, { input, now, ...served }, deps.travel),
    menus: menusOf(0, 0, 0),
    placeOf: (placeId) => meals.placeOf(placeId),
    // The card has no lines, so it gives no hint of what is missing.
    missing: NONE_MISSING,
    served: new Map(),
  });
  return freeFriendsCardOf(answer);
}

// What findFreeFriends was asked, read again for its card; the tool itself checks it.
const askedSchema = z.object({
  date: z.string(),
  meal: z.enum(['lunch', 'dinner']).optional(),
  window: z.object({ from: z.string(), to: z.string() }).optional(),
});

const found = (result: unknown): boolean =>
  typeof result === 'object' && result !== null && 'result' in result && result.result === 'found';

// findFreeFriends with its card for an app that draws answers: the tool as it is, and the card beside its answer when it
// found someone; the tool alone otherwise, its words untouched.
export function withFreeFriendsCard(tool: Tool, card?: FreeFriendsCard): Tool {
  if (card === undefined) {
    return tool;
  }
  return {
    ...tool,
    run: async (value, context) => {
      const result = await tool.run(value, context);
      const asked = askedSchema.safeParse(value);
      if (asked.success && found(result)) {
        const at = { now: context.now, location: context.context.location };
        await presentFreeFriendsCard(card, context.presented, { userId: context.userId, ...asked.data }, at);
      }
      return result;
    },
  };
}
