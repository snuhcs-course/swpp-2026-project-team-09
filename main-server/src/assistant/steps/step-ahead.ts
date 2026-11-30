/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  type AnswerReply,
  type Plan,
  type PlanInput,
  type LeftOutClass,
  type PersonConstraint,
  type PlanPerson,
  type ReplyStep,
} from '../dto/answer.dto.js';
import { cutByWindow, type FixedWindow } from '../free-time/hand-overlap.js';
import { idsOn, skippedOut } from '../free-time/left-out-classes.js';
import { movedStepSentence } from './plan-steps.js';
import { keyOf } from './steps-on-screen.js';
import { type DayItem, endOfDay, onDay } from '../free-time/free-time.js';
import { koreaTime } from '../korea-time.js';

// A step at a fixed time (an event, a 파티, a new 파티) after a step that can move: the moving step's leave-by, its start
// at its Place (source `step`, set again whenever the steps change). Every planner reads it as an item of the asker's
// day there, from that start to the end of the day, as a Class is read: the plan ends in time to walk there, and
// nothing is planned after it.

export const AHEAD_ID = 'step-ahead';

// The leave-by of the fixed step a moving step comes before, or null for a step with no Place or no start.
export function leaveByFor(fixed: ReplyStep): PersonConstraint | null {
  if (fixed.place === null || fixed.startAt === null) {
    return null;
  }
  const time = koreaTime(new Date(fixed.startAt)).slice(11, 16);
  return { kind: 'leaveBy', time, placeId: fixed.place.placeId, source: 'step' };
}

// The asker's items with the step ahead among them, the earliest of several; the items as they are with none.
export function withStepAhead(
  items: readonly DayItem[],
  constraints: readonly PersonConstraint[],
  date: string,
): readonly DayItem[] {
  const ahead = constraints
    .flatMap((one) => (one.kind === 'leaveBy' && one.placeId !== undefined ? [{ ...one, placeId: one.placeId }] : []))
    .toSorted((a, b) => a.time.localeCompare(b.time))[0];
  if (ahead === undefined) {
    return items;
  }
  const item: DayItem = {
    id: AHEAD_ID,
    name: '',
    start: onDay(date, ahead.time),
    end: endOfDay(date),
    placeId: ahead.placeId,
    isClass: false,
  };
  return [...items, item].toSorted((a, b) => a.start.getTime() - b.start.getTime());
}

// What of the asker's day a plan's conditions change: the Classes left out, by their ids, and their constraints, whose
// leave-by at a step's Place is an item of the day.
export interface AskerDay {
  skippedIds: readonly string[];
  constraints: readonly PersonConstraint[];
  // The window the User fixed, which may run into their own items (`hand-overlap.ts`); null for none.
  window?: FixedWindow | null;
}

export const NO_ASKER_DAY: AskerDay = { skippedIds: [], constraints: [] };

// The asker's day of an input: the Classes it leaves out with the conversation's (P05 ticket 70), and its constraints.
export const askerDayOf = (
  {
    date,
    people,
    skipped,
    window,
  }: {
    date: string;
    people: readonly PlanPerson[];
    skipped?: readonly string[];
    window?: FixedWindow & { byHand?: true };
  },
  leftOut: readonly LeftOutClass[] = [],
): AskerDay => ({
  skippedIds: [...(skipped ?? []), ...idsOn(leftOut, date)],
  constraints: people[0]?.constraints ?? [],
  // Only a window set on the time card by hand cuts the asker's items: one in the User's words is a range to look in,
  // planned around them (PR 871's review).
  window: window?.byHand === true ? window : null,
});

// The asker's items: the step ahead among them, the Classes left out taken out, and cut where the window the User fixed
// covers them (`hand-overlap.ts`).
export function askerItems(
  items: readonly DayItem[],
  { skippedIds, constraints, window }: AskerDay,
  date: string,
): {
  items: readonly DayItem[];
  skipped?: readonly DayItem[];
  cutIds?: readonly string[];
  whole?: readonly DayItem[];
} {
  const left = skippedOut([...withStepAhead(items, constraints, date)], skippedIds);
  const cut = cutByWindow(left.items, window, date);
  return cut.cutIds === undefined ? left : { ...left, ...cut, whole: left.items };
}

// An event open for hours, four or more or over several days (a fair, an exhibition), which the asker may come to at
// any time while it is open; one shorter (a talk, a show) has a start that matters (PR 828's decision).
const OPEN_FOR_HOURS_MS = 4 * 60 * 60 * 1000;

export function openForHours({ event }: Plan): boolean {
  if (event?.endAt === null || event?.endAt === undefined) {
    return false;
  }
  return Date.parse(event.endAt) - Date.parse(event.startAt) >= OPEN_FOR_HOURS_MS;
}

// The step a moving step must end in time for: the one right after it on its day, when that one has a start of its own,
// a 파티 to join, an event the asker reaches before it starts, or a new 파티 at a time the User said; null for none. An
// event under way starts when the asker arrives, and a new 파티 with no time when everyone can be there: neither
// bounds the step before (PR 828's review). An events or new 파티 step on screen whose answer this message did not draw
// cannot tell: `kept`, its leave-by stays as it is.
export function boundAfter(
  after: { step: ReplyStep; answer: AnswerReply | null } | undefined,
  date: string,
): ReplyStep | null | 'kept' {
  const fixed = ['events', 'quests', 'new-quest'];
  if (after === undefined || !fixed.includes(after.step.kind) || after.step.startAt === null) {
    return null;
  }
  const { step, answer } = after;
  if (koreaTime(new Date(step.startAt ?? '')).slice(0, 10) !== date) {
    return null;
  }
  if (step.kind === 'quests') {
    return step;
  }
  if (answer === null) {
    return 'kept';
  }
  const [plan] = answer.plans;
  if (step.kind === 'events') {
    const timed = plan !== undefined && !openForHours(plan);
    return timed && plan.event !== undefined && plan.startAt === plan.event.startAt ? step : null;
  }
  return answer.input.kind === 'new-quest' && answer.input.time !== null ? step : null;
}

// For a new step before an events or new 파티 step on screen whose answer this message did not draw, what `kept` cannot
// tell: a new 파티's time from its conditions on screen, an event's own start from its conditions planned again, not
// drawn (PR 828's review: "18시에 저녁도 추가해 줘" before a concert on screen).
export async function boundOfShown(
  after: { step: ReplyStep; answer: AnswerReply | null } | undefined,
  { fresh, date }: { fresh: boolean; date: string },
  shown: PlanInput | undefined,
  read: (input: PlanInput) => Promise<AnswerReply>,
): Promise<ReplyStep | null | 'kept'> {
  const bound = boundAfter(after, date);
  if (bound !== 'kept' || !fresh || after === undefined || shown === undefined) {
    return bound;
  }
  if (shown.kind === 'new-quest') {
    return shown.time === null ? null : after.step;
  }
  if (shown.kind !== 'events') {
    return bound;
  }
  const answer = await read(shown).catch(() => null);
  return answer === null ? bound : boundAfter({ step: after.step, answer }, date);
}

// A meal planned again keeps the picking of Friends its answer opened, while someone is left to pick.
export function keptPicking(before: AnswerReply | null, planned: AnswerReply): AnswerReply {
  const others = planned.plans[0]?.band.others ?? [];
  return before?.pickPeople === true && others.length > 0 ? { ...planned, pickPeople: true } : planned;
}

// The conditions with the leave-by of the fixed step right after them (`fixed`, on their day), in the place of one an
// earlier step set; a leave-by the User said stays. With no fixed step after, none; `kept`, the one of the conditions
// on screen (`shown`).
export function endsBefore<Input extends { people: PlanPerson[] }>(
  input: Input,
  fixed: ReplyStep | null | 'kept',
  shown: Input,
): Input {
  const [asker, ...others] = input.people;
  if (asker === undefined) {
    return input;
  }
  if (fixed === 'kept') {
    const kept = (shown.people[0]?.constraints ?? []).filter((one) => stepLeaveBy(one));
    const own = asker.constraints.filter((one) => !stepLeaveBy(one));
    return { ...input, people: [{ ...asker, constraints: [...own, ...kept] }, ...others] };
  }
  const leaveBy = fixed === null ? null : leaveByFor(fixed);
  const own = asker.constraints.filter(({ kind, source }) => kind !== 'leaveBy' || source !== 'step');
  return { ...input, people: [{ ...asker, constraints: [...own, ...(leaveBy === null ? [] : [leaveBy])] }, ...others] };
}

// The steps a step planned again was fitted to: the one before it, the one at a fixed time after it, or both.
export type Around = '앞' | '뒤' | '앞뒤';

// The sentences of the steps planned again, each fitted to the steps its conditions name.
export function movedSentences(
  added: readonly ReplyStep[],
  slots: readonly { key: string | null; input: { people: PlanPerson[] } | null }[],
  now: Date,
): string {
  const inputs = new Map(slots.map(({ key, input }) => [key, input]));
  return added
    .map((step) => movedStepSentence(step, now, aroundOf(inputs.get(keyOf(step))?.people[0]?.constraints ?? [])))
    .join(' ');
}

// Which steps the conditions were fitted to: a chain from the step before, a leave-by of the step after, or both.
export function aroundOf(constraints: readonly PersonConstraint[]): Around {
  const fromStep = (kind: PersonConstraint['kind']): boolean =>
    constraints.some((one) => one.kind === kind && one.source === 'step');
  const after = constraints.some((one) => one.kind === 'leaveBy' && one.source === 'step' && one.placeId !== undefined);
  const before = fromStep('from') || fromStep('notBefore');
  if (after) {
    return before ? '앞뒤' : '뒤';
  }
  return '앞';
}

// A leave-by the steps set.
const stepLeaveBy = ({ kind, source }: PersonConstraint): boolean => kind === 'leaveBy' && source === 'step';

// Whether these conditions carry a leave-by the steps set.
export const stepLeaveByIn = (input: { people: PlanPerson[] } | null): boolean =>
  (input?.people[0]?.constraints ?? []).some((one) => stepLeaveBy(one));

// A step on screen under way or over, or with no plan, stays as it is: planned again from now it would replace what is
// under way or eaten, and one with no plan has no place among the steps (PR 828's review).
export const staysOnScreen = ({ fresh, step: { startAt } }: { fresh: boolean; step: ReplyStep }, now: Date): boolean =>
  !fresh && (startAt === null || Date.parse(startAt) <= now.getTime());
