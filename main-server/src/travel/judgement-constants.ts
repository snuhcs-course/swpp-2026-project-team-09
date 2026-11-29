/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The numbers of the judgement, in one table, frozen with the evaluation.

// The shuttle is chosen when it is at least this much faster than walking.
export const SHUTTLE_ADVANTAGE_SECONDS = 3 * 60;

// The User arrives at least this long before something starts, for parties and for meals.
export const ARRIVAL_MARGIN_SECONDS = 60;

// The longest a candidate or a Sub Quest is taken at its own end.
export const LONGEST_TIMED_SECONDS = 3 * 60 * 60;

// The shortest stay at a candidate the User leaves early: no end, longer than LONGEST_TIMED_SECONDS, or ending too late.
export const SHORTEST_STAY_SECONDS = 30 * 60;

// How long a Global Event's attending step longer than LONGEST_TIMED_SECONDS or with no end is busy for. A step of the
// User's own is busy for its whole time since P05 ticket 102.
export const OPEN_SUB_QUEST_SECONDS = 30 * 60;

// How far the nearest Place point reaches when a place is mapped to a Place.
export const NEAREST_PLACE_METRES = 150;

// The shortest meal, and the shortest stretch a Friend must share with the User to be free.
export const SHORTEST_MEAL_SECONDS = 15 * 60;

// An unhurried meal: a meal's plans where everyone has this long come before the shorter ones, however near those are.
export const UNHURRIED_MEAL_SECONDS = 30 * 60;

// A meal's start rounds up to the next of these.
export const MEAL_START_STEP_SECONDS = 5 * 60;

// A Restaurant's closing is when its food is last served, not when a meal there ends. One who arrives this close to it
// may find the food or the queue run out, so a meal starts at least this long before.
export const SERVING_CUTOFF_SECONDS = 10 * 60;

// The longest a meal lasts when nothing ends it sooner: no next item, no end the User set.
export const LONGEST_MEAL_SECONDS = 60 * 60;

// When each meal is served across all Restaurants, in Korea. Breakfast is not handled.
export const MEAL_WINDOWS = {
  lunch: { from: '11:00', to: '14:30' },
  dinner: { from: '17:00', to: '19:30' },
} as const;
