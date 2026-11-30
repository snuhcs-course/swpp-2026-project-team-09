/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MealInput, Plan, PlanInput, PlanPerson } from '@/api/assistant-types';
import { windowClockOn } from './time-band';

const NO_WINDOW: MealInput['window'] = { from: null, until: null };

type WithPeople = Extract<PlanInput, { people: PlanPerson[] }>;

export function hasPeople(input: PlanInput): input is WithPeople {
  return input.kind === 'meal' || input.kind === 'new-quest' || input.kind === 'meet' || input.kind === 'study';
}

// The people of the conditions: a meal's, a meet's, a study's, or a new recruiting Quest's, the asker first; none for
// events and Quests.
export function peopleOf(input: PlanInput): readonly PlanPerson[] {
  return hasPeople(input) ? input.people : [];
}

// A study for the asker alone: not together and nobody else, as the main server's `isTogether` reads it.
export function studyAloneInput(input: PlanInput): boolean {
  return input.kind === 'study' && !input.together && input.people.length < 2;
}

// What "일정에 넣기" saves as a Quest taken alone: a meal's Plan for the asker alone, or a study place's alone but
// 관정's, whose seat is booked from its seat ticket (P10 ticket 19; the main server's ticket 24).
export function schedulesAlone(input: PlanInput, plan: Pick<Plan, 'study'>): boolean {
  if (input.kind === 'meal') {
    return input.people.length === 1;
  }
  return studyAloneInput(input) && plan.study?.book === null;
}

// The kinds whose window the User fixes on the band: a meal, a meet, and a study answer.
type Windowed = Extract<PlanInput, { kind: 'meal' | 'meet' | 'study' }>;

function isWindowed(input: PlanInput): input is Windowed {
  return input.kind === 'meal' || input.kind === 'meet' || input.kind === 'study';
}

// The window the User fixed; nothing fixed for the other kinds.
export function windowOf(input: PlanInput): MealInput['window'] {
  return isWindowed(input) ? input.window : NO_WINDOW;
}

// The changes the card makes to the conditions of a Plan before it asks for a recalculation. Each returns new
// conditions and carries the rest over as it is; conditions without people or a window are returned unchanged.

export function withoutPerson(input: PlanInput, userId: string): PlanInput {
  if (!hasPeople(input)) {
    return input;
  }
  const [asker, ...others] = input.people;
  if (asker === undefined || asker.userId === userId) {
    return input;
  }
  return { ...input, people: [asker, ...others.filter((person) => person.userId !== userId)] };
}

export function withPerson(input: PlanInput, userId: string): PlanInput {
  if (!hasPeople(input) || input.people.some((person) => person.userId === userId)) {
    return input;
  }
  return { ...input, people: [...input.people, { userId, constraints: [] }] };
}

export function withBound(input: PlanInput, bound: 'from' | 'until', time: string | null): PlanInput {
  return isWindowed(input) ? { ...input, window: { ...input.window, [bound]: time } } : input;
}

// The band moved whole: its start fixed, and its end left to the server, which plans the longest time from then.
export function withStart(input: PlanInput, time: string): PlanInput {
  return isWindowed(input) ? { ...input, window: { from: time, until: null } } : input;
}

// An end of the band let go at the time `at`, written as a clock on the input's date: past midnight, hours past 24,
// which the main server reads on the next day (P01 ticket 49, P05 ticket 91).
// `other`, the other end as the band shows it, is sent where it is, so that a handle moves itself alone (P01 ticket 57,
// the user's "1 가": the end handle never moves the start, nor the start the end; before, PR 873's review, only one the
// User set in words).
export function withDropped(input: PlanInput, bound: 'from' | 'until', at: string, other?: string): PlanInput {
  if (!isWindowed(input)) {
    return input;
  }
  const otherBound = bound === 'from' ? 'until' : 'from';
  const kept = other === undefined ? input : withBound(input, otherBound, windowClockOn(input.date, other));
  return byHand(withBound(kept, bound, windowClockOn(input.date, at)));
}

// A window set on the time card by hand, which the main server lets run into the User's own items (P01 ticket 50).
function byHand(input: PlanInput): PlanInput {
  return isWindowed(input) ? { ...input, window: { ...input.window, byHand: true } } : input;
}

// The band moved whole to start at the time `at`, written as `withDropped` writes it.
export function withMovedStart(input: PlanInput, at: string): PlanInput {
  return isWindowed(input) ? byHand(withStart(input, windowClockOn(input.date, at))) : input;
}

// The band moved whole into the User's own item (P01 ticket 50): both ends fixed, so that the main server plans over the
// item as the User set it and says what it costs, written as `withDropped` writes them.
export function withMovedSpan(input: PlanInput, startAt: string, endAt: string): PlanInput {
  return isWindowed(input)
    ? {
        ...input,
        window: { from: windowClockOn(input.date, startAt), until: windowClockOn(input.date, endAt), byHand: true },
      }
    : input;
}

// A study answer's conditions with the kind of group study room the User chose on the room ticket (P10 ticket 10);
// other conditions are unchanged.
export function withChosenRoom(input: PlanInput, roomSpaceId: string): PlanInput {
  return input.kind === 'study' ? { ...input, chosen: { ...input.chosen, roomSpaceId } } : input;
}

export function withOrigin(input: PlanInput, placeId: string): PlanInput {
  // A new party's people carry no constraints: the main server refuses them.
  if (!hasPeople(input) || input.kind === 'new-quest') {
    return input;
  }
  const [asker, ...others] = input.people;
  if (asker === undefined) {
    return input;
  }
  const constraints = [
    ...asker.constraints.filter((constraint) => constraint.kind !== 'from'),
    { kind: 'from' as const, placeId, source: 'asker' as const },
  ];
  return { ...input, people: [{ ...asker, constraints }, ...others] };
}

// The conditions to recalculate with that Class back in the plan, of any kind (P04 ticket 93, P01 ticket 40): the
// conversation's list, which the recalculation sends, no longer holds it, and a meal's own field loses it too, without
// the field once none is left out, so that a main server before the field is sent nothing new. Always new conditions,
// so that the recalculation is asked.
export function withoutSkipped(input: PlanInput, classId: string): PlanInput {
  if (input.kind !== 'meal' || !(input.skipped ?? []).includes(classId)) {
    return { ...input };
  }
  const { skipped = [], ...rest } = input;
  const left = skipped.filter((id) => id !== classId);
  return left.length === 0 ? rest : { ...rest, skipped: left };
}
