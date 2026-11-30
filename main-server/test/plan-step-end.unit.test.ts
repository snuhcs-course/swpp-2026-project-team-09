/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { type Plan, type PlanInput } from '../src/assistant/dto/answer.dto.js';
import { subQuestsOf } from '../src/plans/plans.service.js';

// The steps a Plan is made into (P05 ticket 108): a Plan whose end the User did not set is not stored with the free
// stretch it was planned in ("until someone is next busy", possibly hours), since a step of the User's own is busy for
// its whole time (P05 ticket 102). Its end is the Plan's own stay where it has one, else an hour after the start, on
// its day. An end the User set is kept.

const DATE = '2098-04-01';
const at = (clock: string): string => `${DATE}T${clock}:00+09:00`;

type Made = Pick<Plan, 'subQuests' | 'endAt'>;

function plan(startAt: string, endAt: string): Made {
  return { endAt, subQuests: [{ at: startAt, placeId: 'place-1', title: '자하연에서 만나기' }] };
}

function meet(until: string | null): PlanInput {
  return { kind: 'meet', date: DATE, people: [], window: { from: '14:00', until }, placeId: null };
}

const endOf = (made: Made, input: PlanInput): string | undefined =>
  subQuestsOf(made, input).at(-1)?.endsAt?.toISOString();

describe('A meeting made from its Plan', () => {
  it('with no end the User set ends an hour after its start, not when the free stretch does', () => {
    expect(endOf(plan(at('14:00'), at('22:00')), meet(null))).toBe(new Date(at('15:00')).toISOString());
  });

  it('keeps a free stretch shorter than an hour as its end', () => {
    expect(endOf(plan(at('14:00'), at('14:40')), meet(null))).toBe(new Date(at('14:40')).toISOString());
  });

  it('keeps an end the User set', () => {
    expect(endOf(plan(at('14:00'), at('17:00')), meet('17:00'))).toBe(new Date(at('17:00')).toISOString());
  });

  it('late in the day ends on its own day', () => {
    expect(endOf(plan(at('23:30'), at('24:00')), meet(null))).toBe(new Date(at('23:55')).toISOString());
  });
});

describe('A meal made from its Plan', () => {
  it('keeps its planned stay', () => {
    const meal = { kind: 'meal', date: DATE, meal: 'lunch', people: [], window: { from: null, until: null } };
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a meal's input, of the fields the end reads
    expect(endOf(plan(at('12:00'), at('12:45')), meal as unknown as PlanInput)).toBe(
      new Date(at('12:45')).toISOString(),
    );
  });
});
