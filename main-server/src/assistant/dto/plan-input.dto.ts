/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { QuestBoard } from '../../generated/prisma/client.js';
import { CUISINE_WORD_LIST, type CuisineWord } from '../../menus/cuisine-words.js';
import { clockTime, windowClock } from '../free-time/tool-parts.js';
import { mealWindowSchema } from '../refusals/relax.dto.js';

// The conditions of a plan, part of the contract of `answer.dto.ts`, which exports them again.

// The conditions of a plan: what a recalculation needs, and nothing the server can read itself.
export type PlanInput = MealInput | EventsInput | QuestsInput | NewQuestInput | MeetInput | StudyInput;

export interface MealInput {
  kind: 'meal';
  // YYYY-MM-DD in Korea.
  date: string;
  meal: 'lunch' | 'dinner';
  // Everyone of the plan, the asker first.
  people: PlanPerson[];
  // What the User fixed on the time band or in words. `now`: the User said 지금; with `from` too, it was eased to it.
  // `byHand`: set on the time card, which may run into the asker's own items (P01 ticket 50).
  window: { from: string | null; until: string | null; now?: boolean; byHand?: true };
  // The Place the User fixed.
  placeId: string | null;
  // The asker's Classes of the day left out of this plan, as the ids of their times: the meal may use that time. Absent
  // for none, as a main server before it never sends it.
  skipped?: string[];
  // The kind of food on screen: the plans of the Restaurants that serve it come first. Absent or null for none.
  cuisine?: CuisineWord | null;
  // The highest price per person in won (P05 ticket 53): the Restaurants whose list price is at or under it come first,
  // the others after them. Absent for none.
  maxPrice?: number;
  // The cheapest first, by list price (싼 데). Absent for the usual order.
  cheapFirst?: true;
}

// Where the asker can study that day (P10). Alone, the study places they may use that fit `what`, within `area` when
// they asked for 근처, ranked as a meal's plans are. Together, or with Friends added by the time card's "+ 같이", a 관정
// group study room at everyone's free time.
export interface StudyInput {
  kind: 'study';
  // YYYY-MM-DD in Korea.
  date: string;
  // quiet: 열람실 and 도서관; group: rooms to study together; pc: computers; any: every kind. Alone only.
  what: 'quiet' | 'group' | 'pc' | 'any';
  // The asker first, then the Friends added: 1 to 8, a party's limit.
  people: PlanPerson[];
  // Studying together (같이, 스터디, 조모임): the group study room answer, even before any Friend is added. With Friends
  // it is that answer whatever this says; false with the asker alone is the answer alone.
  together: boolean;
  window: { from: string | null; until: string | null; byHand?: true };
  // The visible map area the User asked within (근처, 이 주변); null for the whole campus. Alone only.
  area: { south: number; west: number; north: number; east: number } | null;
  // With Friends, the length asked ("2시간"); null for from–until, else three hours.
  minutes: number | null;
  // What the User chose on the answer, kept across adding and removing Friends: the 관정 seat space alone, the room
  // kind with Friends. Null until chosen.
  chosen: { seatSpaceId: string | null; roomSpaceId: string | null };
}

// When the asker and their Friends are free together that day, and where they meet.
export interface MeetInput {
  kind: 'meet';
  // YYYY-MM-DD in Korea.
  date: string;
  // The asker first, then the Friends.
  people: PlanPerson[];
  window: { from: string | null; until: string | null; byHand?: true };
  placeId: string | null;
}

// The Global Events of a day the asker can attend.
export interface EventsInput {
  kind: 'events';
  // YYYY-MM-DD in Korea.
  date: string;
  // Only these, as a search or a mark gave them; null for every event of the day.
  eventIds: string[] | null;
  // The step before them, set by the steps for an event open for hours that follows it: the asker sets out from its
  // Place at its end (HH:MM), as from an item of the day. Absent otherwise.
  after?: { placeId: string; time: string };
}

// Recruiting Quests the asker could join: those going to a Global Event, or those a search gave. One of the two.
export interface QuestsInput {
  kind: 'quests';
  globalEventId: string | null;
  questIds: string[] | null;
  // The activity the User asked 파티 for, in their words ("배드민턴"), which a no-plan answer offers to recruit for.
  // Absent when they named none, and from an app before it.
  activity?: string;
}

// A recruiting Quest the asker would make: for a Global Event at its Place, or for an activity at a Place.
export interface NewQuestInput {
  kind: 'new-quest';
  // YYYY-MM-DD in Korea.
  date: string;
  globalEventId: string | null;
  // Without a Global Event: what the User asked for ("배드민턴"), and the Place they said or the answer chose.
  title: string | null;
  placeId: string | null;
  // HH:MM the User said; null for the earliest everyone can be there.
  time: string | null;
  // The asker first, then the Friends to invite.
  people: PlanPerson[];
  // The Board it is posted on; Hobby when left out.
  board?: QuestBoard;
  // How many people in all, the asker included, as the User said it ("4명"): at least the plan's people. Left out, as
  // many as the plan has and at least CAPACITY_MIN (new-quest-answer.ts).
  capacity?: number;
  // `approval` when the User approves each member ("승인제로"); open when left out.
  joinPolicy?: 'open' | 'approval';
}

export interface PlanPerson {
  userId: string;
  constraints: PersonConstraint[];
}

// `source` says who set it: the asker (words, a tap, a drag), the person it is about, or, for an app that says `answers`,
// the step before it in the same steps, which the server sets again whenever that step changes (P05 ticket 74).
export type ConstraintSource = 'asker' | 'person' | 'step';

export type PersonConstraint =
  | { kind: 'from'; placeId: string; source: ConstraintSource }
  | { kind: 'notBefore'; time: string; source: ConstraintSource }
  // `placeId`: the leave-by of a step at a fixed time that follows, at its Place (source `step`), which the planners read
  // as an item of the asker's day there (steps/step-ahead.ts). Absent for a leave-by the User said.
  | { kind: 'leaveBy'; time: string; placeId?: string; source: ConstraintSource };

// The most people of a plan, and the most constraints on each.
const PEOPLE_MAX = 8;
const CONSTRAINTS_MAX = 8;
// The most events an answer of events is asked for by id, and the most Quests an answer of Quests.
export const EVENT_IDS_MAX = 20;
export const QUEST_IDS_MAX = 20;
// The most Classes a meal leaves out: more than a day's Classes come to.
const SKIPPED_MAX = 12;

// The longest title of a new Quest, as a Quest's title.
const TITLE_MAX = 50;
// A meal's price ceiling, in won: far above any meal on the campus.
export const MAX_PRICE = 100_000;

const constraintSource = z.enum(['asker', 'person', 'step']);

const personConstraintSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('from'), placeId: z.uuid(), source: constraintSource }),
  z.strictObject({ kind: z.literal('notBefore'), time: clockTime, source: constraintSource }),
  z.strictObject({
    kind: z.literal('leaveBy'),
    time: clockTime,
    placeId: z.uuid().optional(),
    source: constraintSource,
  }),
]);

const planPeopleSchema = z
  .array(z.strictObject({ userId: z.uuid(), constraints: z.array(personConstraintSchema).max(CONSTRAINTS_MAX) }))
  .max(PEOPLE_MAX);

const windowSchema = z
  .strictObject({ from: windowClock.nullable(), until: windowClock.nullable(), byHand: z.literal(true).optional() })
  .refine(({ from, until }) => from === null || until === null || from < until, 'Expected from before until');

const mealInputSchema = z.strictObject({
  kind: z.literal('meal'),
  date: z.iso.date(),
  meal: z.enum(['lunch', 'dinner']),
  people: planPeopleSchema.min(1),
  window: mealWindowSchema,
  placeId: z.uuid().nullable(),
  skipped: z.array(z.uuid()).max(SKIPPED_MAX).optional(),
  cuisine: z.enum(CUISINE_WORD_LIST).nullable().optional(),
  maxPrice: z.number().int().positive().max(MAX_PRICE).optional(),
  cheapFirst: z.literal(true).optional(),
});

// A meet has a Friend: without one there is nobody to meet.
const meetInputSchema = z.strictObject({
  kind: z.literal('meet'),
  date: z.iso.date(),
  people: planPeopleSchema.min(2),
  window: windowSchema,
  placeId: z.uuid().nullable(),
});

const eventsInputSchema = z.strictObject({
  kind: z.literal('events'),
  date: z.iso.date(),
  eventIds: z.array(z.uuid()).max(EVENT_IDS_MAX).nullable(),
  after: z.strictObject({ placeId: z.uuid(), time: clockTime }).optional(),
});

const questsInputSchema = z
  .strictObject({
    kind: z.literal('quests'),
    globalEventId: z.uuid().nullable(),
    questIds: z.array(z.uuid()).max(QUEST_IDS_MAX).nullable(),
    activity: z.string().trim().min(1).max(TITLE_MAX).optional(),
  })
  .refine(
    ({ globalEventId, questIds }) => (globalEventId === null) !== (questIds === null),
    'Expected a Global Event or Quests',
  );

// A new Quest's people carry no constraints.
// The number of people a new recruiting Quest may be posted for, as a Quest's capacity is checked (2 for an open or an
// approval Quest).
export const NEW_QUEST_CAPACITY = { min: 2, max: 8 } as const;

const newQuestInputSchema = z
  .strictObject({
    kind: z.literal('new-quest'),
    date: z.iso.date(),
    globalEventId: z.uuid().nullable(),
    title: z.string().trim().min(1).max(TITLE_MAX).nullable(),
    placeId: z.uuid().nullable(),
    time: clockTime.nullable(),
    people: z
      .array(z.strictObject({ userId: z.uuid(), constraints: z.array(personConstraintSchema).max(0) }))
      .min(1)
      .max(PEOPLE_MAX),
    board: z.enum(QuestBoard).optional(),
    capacity: z.int().min(NEW_QUEST_CAPACITY.min).max(NEW_QUEST_CAPACITY.max).optional(),
    joinPolicy: z.enum(['open', 'approval']).optional(),
  })
  .refine(
    ({ globalEventId, title, placeId }) =>
      globalEventId === null ? title !== null && placeId !== null : title === null && placeId === null,
    'Expected a Global Event, or a title and a Place',
  );

const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);

const catalogueId = z.string().trim().min(1).max(40);

// A study plan is the asker's, with up to 7 Friends (2026-11-27). A room request sent from its answer keeps it too.
export const studyInputSchema = z.strictObject({
  kind: z.literal('study'),
  date: z.iso.date(),
  what: z.enum(['quiet', 'group', 'pc', 'any']),
  people: planPeopleSchema.min(1),
  together: z.boolean(),
  window: windowSchema,
  minutes: z.int().min(1).max(1440).nullable(),
  chosen: z.strictObject({ seatSpaceId: catalogueId.nullable(), roomSpaceId: catalogueId.nullable() }),
  area: z
    .strictObject({ south: latitude, west: longitude, north: latitude, east: longitude })
    .refine(
      ({ south, north, west, east }) => south < north && west < east,
      'Expected south before north, west before east',
    )
    .nullable(),
});

export const planInputSchema = z.discriminatedUnion('kind', [
  mealInputSchema,
  eventsInputSchema,
  questsInputSchema,
  newQuestInputSchema,
  meetInputSchema,
  studyInputSchema,
]);
