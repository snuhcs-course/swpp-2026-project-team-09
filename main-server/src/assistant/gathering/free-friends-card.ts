/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type Position } from '../../common/geometry.js';
import { type TravelProvider } from '../../travel/travel.js';
import { type AnswerReply, type MealInput, type PlanInput } from '../dto/answer.dto.js';
import { type Presented, type Tool, type ToolContext } from '../feature.js';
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

// Builds the card for findFreeFriends when the app draws answers and a meal was named, and keeps it for the run's end,
// unless that meal's plan is on screen, which the words alone keep in sight (PR 897's review). A card that fails is
// left out, the tool's answer standing.
export async function keepFreeFriendsCard(
  card: FreeFriendsCard | undefined,
  presented: Presented,
  asked: { userId: string; date: string; meal?: 'lunch' | 'dinner'; window?: { from: string; to: string } },
  at: { now: Date; location: Position | null; shown: PlanInput | null },
): Promise<void> {
  if (card === undefined || asked.meal === undefined || onScreen(at.shown, asked)) {
    return;
  }
  const input = freeFriendsInput(asked.userId, asked.date, asked.meal, asked.window);
  const answer = await card(asked.userId, input, at).catch(() => null);
  if (answer !== null) {
    presented.freeFriendsCard = answer;
  }
}

// Once every tool has run, the card kept is presented beside nothing: never in the place of what the run drew (a plan
// with 민수, findFriend's Lookup, a refusal, a Proposal, a card) or of the buttons it put under the words, whichever tool of a step finished
// first (PR 897's review).
export function presentFreeFriendsCard(presented: Presented): void {
  const card = presented.freeFriendsCard;
  delete presented.freeFriendsCard;
  if (card !== undefined && !drawsAlready(presented)) {
    presentAnswer(presented, card);
  }
}

// The feature's work after the run, and then the card.
export function presentingFreeFriendsCard(
  afterRun: (context: ToolContext) => Promise<void>,
): (context: ToolContext) => Promise<void> {
  return async (context) => {
    await afterRun(context);
    presentFreeFriendsCard(context.presented);
  };
}

const onScreen = (shown: PlanInput | null, asked: { date: string; meal?: string }): boolean =>
  shown !== null && shown.kind === 'meal' && shown.date === asked.date && shown.meal === asked.meal;

// What the run drew that an answer would take the place of: the app draws a Proposal and a card such as a booking only
// beside no answer.
function drawsAlready(presented: Presented): boolean {
  const { answer, lookup, refusal, proposal, cards, mapButtons, offers = [] } = presented;
  const shown = answer !== null || lookup !== null || refusal !== null || proposal !== null || cards.length > 0;
  return shown || mapButtons.length > 0 || offers.length > 0;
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

// The card for an app that draws answers; none for one that does not.
export function freeFriendsCardFor(
  meals: MealPlanService,
  deps: { days: UserDayService; travel: TravelProvider },
  drawsAnswers: boolean,
): FreeFriendsCard | undefined {
  return drawsAnswers ? (userId, input, at) => freeFriendsCard(meals, deps, userId, input, at) : undefined;
}

// What findFreeFriends was asked, read again for its card; the tool itself checks it.
const askedSchema = z.object({
  date: z.string(),
  meal: z.enum(['lunch', 'dinner']).optional(),
  window: z.object({ from: z.string(), to: z.string() }).optional(),
});

const found = (result: unknown): boolean =>
  typeof result === 'object' && result !== null && 'result' in result && result.result === 'found';

// findFreeFriends with its card for an app that draws answers: the tool as it is, and the card kept for the run's end
// when it found someone; the tool alone otherwise, its words untouched.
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
        const at = { now: context.now, location: context.context.location, shown: context.context.conditions };
        await keepFreeFriendsCard(card, context.presented, { userId: context.userId, ...asked.data }, at);
      }
      return result;
    },
  };
}
