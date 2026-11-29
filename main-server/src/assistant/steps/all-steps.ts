/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlaceDto } from '../../places/dto/place.dto.js';
import { type AnswerReply, type MealInput, type PlanInput, type ReplyStep } from '../dto/answer.dto.js';
import { fittedStep, STEPS_MAX } from '../dto/reply-step.dto.js';
import { type Presented, type ToolContext } from '../feature.js';
import { type DayItem, onDay } from '../free-time/free-time.js';
import { idsOn, leftOutNow } from '../free-time/left-out-classes.js';
import { windowOf } from '../gathering/plan-conditions.js';
import { koreaDate, koreaTime } from '../korea-time.js';
import { settleAnswer } from '../presented.js';
import {
  answerStep,
  bookingSteps,
  chainedInput,
  isBookCard,
  planChanged,
  pointOf,
  stepBeforeMeal,
  stepOrder,
  withoutChain,
} from './plan-steps.js';
import { eventsAfterSteps } from './event-after.js';
import { boundOfShown, endsBefore, keptPicking, movedSentences, staysOnScreen, stepLeaveByIn } from './step-ahead.js';
import { isFixed, isMovable, type Movable } from './step-kinds.js';
import { keyFor, keyOf, onScreen, withScreenKeys } from './steps-on-screen.js';

// The steps of a conversation for an app that says `answers` (P05 ticket 74): the steps on screen as the app sends them
// back (`context.steps`, with each answer's conditions in `context.answers`), this message's answers and bookings in the
// place of those of the same request and the new ones after them, in time order, whenever there are two or more. Each
// answer's step names its answer by its request's key.
//
// A step that can move right before a step at a fixed time on its day ends in time for it: a leave-by at that step's
// Place (steps/step-ahead.ts), which every planner reads as an item of the asker's day there, so the walk counts. When
// no plan fits before it, the moving step answers none, and the fixed step stays as it is.
//
// A step that can move (a meal, a meet, a study place) sets out from the step before it, not before that step ends:
// constraints whose source is `step`, which the server sets again whenever that step changes, while a start the User
// named holds. A step on screen follows the step before it there; a new one, the latest step that starts no later than
// it. Every step whose conditions change is planned again, through the planner of POST /assistant/answers, and the
// reply gives its answer again. A step at a fixed time (the events of a day, Quests, a new 파티) never moves: one that
// starts before a step before it ends stays a step, not done, and says why.

export { isFixed, isMovable, type Movable } from './step-kinds.js';

export interface AllStepsServices {
  // The Place of 관정도서관.
  kwanjeong: () => PlaceDto | null;
  // The answer again, from these conditions, as POST /assistant/answers plans it.
  replan: (input: PlanInput, context: ToolContext) => Promise<AnswerReply>;
  // The asker's Classes and Quests of a day.
  itemsOn: (userId: string, date: string) => Promise<DayItem[]>;
}

type Asking = Pick<ToolContext, 'userId' | 'context' | 'presented'>;

const clockOf = (at: number): string => koreaTime(new Date(at)).slice(11, 16);

const isBooking = ({ kind }: ReplyStep): boolean => kind === 'seat' || kind === 'room';

const dayOf = ({ startAt }: ReplyStep): string | null => (startAt === null ? null : koreaDate(new Date(startAt)));

const startOf = ({ startAt }: ReplyStep): number => (startAt === null ? Number.NaN : Date.parse(startAt));

// The earliest a step that can move may start: a meal's window, the time asked from, else when its plan starts.
export function askedStart(input: Movable, startAt: string | null = null): Date | null {
  if (input.kind === 'meal') {
    return windowOf(input).start;
  }
  if (input.window.from !== null) {
    return onDay(input.date, input.window.from);
  }
  return startAt === null ? null : new Date(startAt);
}

// One step of the conversation as the server settles it.
interface Slot {
  step: ReplyStep;
  // The request of an answer's step.
  key: string | null;
  // The conditions of a step that can move, when they are known.
  input: Movable | null;
  // The answer this message drew for it.
  answer: AnswerReply | null;
  // Whether it stands where a step on screen stood, after the steps before it there.
  onScreen: boolean;
  // Whether this message drew or booked it.
  fresh: boolean;
}

// The steps of the bookings so far, 관정도서관's Place looked up only when there is one.
function bookingsOf(presented: Presented, kwanjeong: () => PlaceDto | null): ReplyStep[] {
  if (!presented.cards.some((card) => isBookCard(card)) && (presented.notDone ?? []).length === 0) {
    return [];
  }
  const place = kwanjeong();
  return bookingSteps(presented, place === null ? null : pointOf(place));
}

// The slots by when their steps start, a step without a time last; slots at the same time stay as they came.
const inSlotOrder = (slots: readonly Slot[]): Slot[] =>
  slots.toSorted(
    (a, b) =>
      (a.step.startAt === null ? Number.POSITIVE_INFINITY : startOf(a.step)) -
      (b.step.startAt === null ? Number.POSITIVE_INFINITY : startOf(b.step)),
  );

// The slots with one of this message in the place of the slot on screen it replaces, or after them.
function placed(slots: readonly Slot[], slot: Slot, replaces: (other: Slot) => boolean): Slot[] {
  const at = slots.findIndex((other) => other.onScreen && !other.fresh && replaces(other));
  return at === -1 ? [...slots, slot] : slots.with(at, { ...slot, onScreen: true });
}

// The conversation's steps in time order: those on screen the message did not withdraw, with this message's bookings in
// the place of one of the same unit that day, its answers in the place of the one of the same request, under its key,
// and its new ones among them by when they start, so that a step a follow-up adds between two on screen is the step
// before the later one.
function slotsOf({ context, presented }: Asking, kwanjeong: () => PlaceDto | null): Slot[] {
  const screen = onScreen(context);
  const withdrawn = new Set((presented.withdrawn ?? []).map((key) => screen.keys.get(key) ?? key));
  const shown = screen.steps.flatMap((step): Slot[] => {
    const key = keyOf(step);
    const input = key === null ? undefined : screen.inputs.get(key);
    const movable = input !== undefined && isMovable(input) ? input : null;
    return key !== null && withdrawn.has(key)
      ? []
      : [{ step, key, input: movable, answer: null, onScreen: true, fresh: false }];
  });
  const booked = bookingsOf(presented, kwanjeong).reduce(
    (slots, step) =>
      placed(
        slots,
        { step, key: null, input: null, answer: null, onScreen: false, fresh: true },
        (other) => isBooking(other.step) && other.step.kind === step.kind && dayOf(other.step) === dayOf(step),
      ),
    shown,
  );
  const drawn = (presented.answers ?? []).reduce((slots, answer) => {
    const key = keyFor(screen, answer.input);
    const input = isMovable(answer.input) ? answer.input : null;
    const slot = { step: answerStep(answer, key), key, input, answer, onScreen: false, fresh: true };
    return placed(slots, slot, (other) => other.key === key);
  }, booked);
  return inSlotOrder(drawn);
}

const usableOn =
  (date: string) =>
  ({ step }: Slot): boolean =>
    step.place !== null && step.startAt !== null && dayOf(step) === date;

const latestOf = (slots: readonly Slot[]): ReplyStep | null =>
  slots.toSorted((a, b) => startOf(a.step) - startOf(b.step)).at(-1)?.step ?? null;

// The step a slot follows: for one on screen, the step before it with a place on its day; for a new one, the latest
// other step with a place on its day that starts no later than it does.
function stepBeforeSlot(slots: readonly Slot[], at: number): ReplyStep | null {
  const slot = slots[at];
  if (slot?.input === null || slot === undefined) {
    return null;
  }
  const usable = usableOn(slot.input.date);
  if (slot.onScreen) {
    return slots.slice(0, at).findLast((other) => usable(other))?.step ?? null;
  }
  const start = slot.step.startAt === null ? askedStart(slot.input)?.getTime() : startOf(slot.step);
  return latestOf(
    slots.filter(
      (other, index) => index !== at && usable(other) && start !== undefined && startOf(other.step) <= start,
    ),
  );
}

const withConstraints = <Input extends Movable>(
  input: Input,
  change: (asker: Input['people'][number]) => Input['people'][number],
): Input => {
  const [asker, ...others] = input.people;
  return asker === undefined ? input : { ...input, people: [change(asker), ...others] };
};

const unchained = <Input extends Movable>(input: Input): Input =>
  withConstraints(input, (asker) => ({ ...asker, constraints: withoutChain(asker.constraints) }));

// The asker's constraints in any order: one the User added after a chain changes nothing about where they set out.
const constraintsOf = (input: Movable): string =>
  (input.people[0]?.constraints ?? [])
    .map((one) => JSON.stringify(one))
    .toSorted((a, b) => a.localeCompare(b))
    .join();

const sameConstraints = (a: Movable, b: Movable): boolean => constraintsOf(a) === constraintsOf(b);

// The conditions set out from the step before. Without one they stay as they are, unless the steps on screen are known,
// when a chain of an earlier step is dropped with it; so is a chain over a start the User named. When an item of the
// asker's day lies between the step before's end and their start, they set out from no step: the planner sets the asker
// out from that item itself. A Class left out is no such item. An app before `answers` reads the chain as the asker's
// own (`source`, P05 ticket 78).
export async function startAfter<Input extends Movable>(
  input: Input,
  before: ReplyStep | null,
  asking: Asking,
  services: Pick<AllStepsServices, 'itemsOn'>,
  source: 'asker' | 'step' = 'step',
): Promise<Input> {
  const end = before?.endAt ?? before?.startAt ?? null;
  const chained = before === null ? null : chainedInput(input, before, source);
  if (before === null && asking.context.steps === undefined) {
    return input;
  }
  if (chained === null || end === null) {
    return unchained(input);
  }
  const left = new Set(idsOn(leftOutNow(asking), input.date));
  const items = await services.itemsOn(asking.userId, input.date);
  const from = Date.parse(end);
  const until = askedStart(input)?.getTime() ?? Number.POSITIVE_INFINITY;
  const between = items.some((item) => !left.has(item.id) && item.end.getTime() > from && item.start.getTime() < until);
  return between ? unchained(input) : chained;
}

// The meal's conditions set out from the step before it while the model plans it, so that the plan the model reads and
// words is the one the app shows: a meal on screen follows the step before it there; a new one, by time, the step a
// meal follows (`stepBeforeMeal`), among this message's bookings and answers. So does it for an app before `answers`,
// which is shown that meal alone and reads the chain as the asker's own (P05 ticket 78).
export function mealAfterSteps(
  input: MealInput,
  asking: Asking,
  kwanjeong: () => PlaceDto | null,
  services: Pick<AllStepsServices, 'itemsOn'>,
  source: 'asker' | 'step' = 'step',
): Promise<MealInput> {
  const key = keyFor(onScreen(asking.context), input);
  const slots = slotsOf(asking, kwanjeong);
  const own = slots.findIndex((slot) => slot.key === key && slot.onScreen);
  const slot = slots[own];
  if (slot !== undefined) {
    return startAfter(input, stepBeforeSlot(slots.with(own, { ...slot, input }), own), asking, services, source);
  }
  const before = stepBeforeMeal(
    slots.filter((other) => other.key !== key).map(({ step }) => step),
    input,
  );
  return startAfter(input, before, asking, services, source);
}

interface Settled {
  slots: Slot[];
  // The keys of the answers the model worded that were planned again into another plan.
  moved: string[];
}

// The step whose conditions changed but could not be planned again: it stays as it was, not done, since it no longer
// follows the step before it.
const NOT_REPLANNED = '앞 일정이 바뀌었는데 다시 짜지 못했어요';

// A slot whose conditions changed, planned again. A replan that fails keeps the answer it had, so that the rest of the
// reply still reaches the User.
async function settled(
  slots: readonly Slot[],
  at: number,
  context: ToolContext,
  services: AllStepsServices,
): Promise<Settled> {
  const slot = slots[at];
  if (slot?.input === null || slot === undefined || slot.key === null) {
    return { slots: [...slots], moved: [] };
  }
  if (staysOnScreen(slot, context.now)) {
    return { slots: [...slots], moved: [] };
  }
  const after = slots[at + 1];
  const screen = onScreen(context.context).inputs;
  const moving = { fresh: slot.fresh, date: slot.input.date };
  const fixed = await boundOfShown(after, moving, screen.get(after?.key ?? ''), (one) => services.replan(one, context));
  const chained = await startAfter(slot.input, stepBeforeSlot(slots, at), context, services);
  // `kept` reads the leave-by of the conditions on screen, which this message's own may have dropped.
  const shown = screen.get(slot.key);
  const input = endsBefore(chained, fixed, shown !== undefined && isMovable(shown) ? shown : slot.input);
  if (sameConstraints(input, slot.input)) {
    return { slots: [...slots], moved: [] };
  }
  const replanned = await services.replan(input, context).catch(() => null);
  const planned = replanned === null ? null : keptPicking(slot.answer, replanned);
  if (planned === null) {
    const step = { ...slot.step, status: 'not-done' as const, reason: NOT_REPLANNED };
    return { slots: slots.with(at, { ...slot, step }), moved: [] };
  }
  settleAnswer(context.presented, planned);
  const next = { ...slot, step: answerStep(planned, slot.key), input, answer: planned };
  const moved = slot.answer !== null && planChanged(slot.answer, planned);
  return { slots: slots.with(at, next), moved: moved ? [slot.key] : [] };
}

// The order the steps that can move are settled in: the order of the steps, so that the step before one is settled
// first.
const settleOrder = (slots: readonly Slot[]): number[] =>
  slots.flatMap((slot, at) => (slot.input === null ? [] : [at]));

// A step at a fixed time that starts before a step before it ends cannot be reached: it stays, not done, with why. Only
// the steps done keep the User busy: a refused seat or an event out of reach holds no time. A step on screen once out
// of reach is judged again.
function withReach(steps: readonly ReplyStep[]): ReplyStep[] {
  const judged: ReplyStep[] = [];
  for (const each of steps) {
    judged.push(reachOf(each, judged));
  }
  return judged;
}

// The step judged after the steps before it.
function reachOf(each: ReplyStep, before: readonly ReplyStep[]): ReplyStep {
  if (!isFixed(each) || each.place === null || each.startAt === null) {
    return each;
  }
  const step = { ...each, status: 'shown' as const, reason: null };
  const ends = before.flatMap(({ status, endAt }) => (status === 'shown' && endAt !== null ? [Date.parse(endAt)] : []));
  const latest = Math.max(...ends);
  return latest > startOf(step)
    ? { ...step, status: 'not-done', reason: `앞 일정이 ${clockOf(latest)}에 끝나 제때 갈 수 없어요` }
    : step;
}

// Puts the conversation's steps in what the run presented, when there are two or more, each step that can move set out
// from the one before it, and gives every answer of the reply its key on screen. The plan set out from the step before
// stands: when it is not the one the model worded, the reply adds a sentence for that step to the model's words.
export async function presentAllSteps(context: ToolContext, services: AllStepsServices): Promise<void> {
  const { presented } = context;
  const slots = slotsOf(context, services.kwanjeong);
  delete presented.notDone;
  // A step left alone keeps no leave-by of a step that is gone (PR 828's review).
  const [alone] = slots;
  if (slots.length === 1 && alone !== undefined && stepLeaveByIn(alone.input)) {
    await settled(slots, 0, context, services);
  }
  if (slots.length >= 2) {
    const done = await settleOrder(slots).reduce(
      async (sofar: Promise<Settled>, at) => {
        const { slots: current, moved } = await sofar;
        const next = await settled(current, at, context, services);
        return { slots: next.slots, moved: [...moved, ...next.moved] };
      },
      Promise.resolve({ slots, moved: [] }),
    );
    const followed = await eventsAfterSteps(done.slots, context, services.replan);
    presented.steps = withReach(stepOrder(followed.slots.map(({ step }) => step)))
      .slice(-STEPS_MAX)
      .map((step) => fittedStep(step));
    const movedKeys = new Set([...done.moved, ...followed.moved]);
    const added = presented.steps.filter((step) => movedKeys.has(keyOf(step) ?? ''));
    if (added.length > 0) {
      presented.addedWords = movedSentences(added, followed.slots, context.now);
    }
  }
  Object.assign(presented, withScreenKeys(onScreen(context.context), presented));
}
