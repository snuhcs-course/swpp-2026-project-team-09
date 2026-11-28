/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type LeftOutClass, type PersonConstraint, type PlanPerson, type ReplyStep } from '../dto/answer.dto.js';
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
}

export const NO_ASKER_DAY: AskerDay = { skippedIds: [], constraints: [] };

// The asker's day of an input: the Classes it leaves out with the conversation's (P05 ticket 70), and its constraints.
export const askerDayOf = (
  { date, people, skipped }: { date: string; people: readonly PlanPerson[]; skipped?: readonly string[] },
  leftOut: readonly LeftOutClass[] = [],
): AskerDay => ({
  skippedIds: [...(skipped ?? []), ...idsOn(leftOut, date)],
  constraints: people[0]?.constraints ?? [],
});

// The asker's items: the step ahead among them, the Classes left out taken out.
export const askerItems = (
  items: readonly DayItem[],
  { skippedIds, constraints }: AskerDay,
  date: string,
): ReturnType<typeof skippedOut> => skippedOut([...withStepAhead(items, constraints, date)], skippedIds);

// The conditions with the leave-by of the fixed step right after them (`fixed`, on their day), in the place of one an
// earlier step set; a leave-by the User said stays. With no fixed step after, none.
export function endsBefore<Input extends { people: PlanPerson[] }>(input: Input, fixed: ReplyStep | null): Input {
  const [asker, ...others] = input.people;
  if (asker === undefined) {
    return input;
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
