/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { outcomeOf, roleOf } from '../eval/normalise.ts';
import { FixtureTravel, seedWalkingTable } from '../eval/p4/travel-fixture.ts';
import { scoreTurn } from '../eval/score.ts';
import { call, expectOf, names, turn } from './eval-traces.ts';

// Two faults of the evaluation found by the Iteration 5 run (eval/i5/README.md, "Faults of the evaluation"): the travel
// stand-in knew no way between the P6 world's Places, and the scorer read a plan chosen with choosePlan as no action.

const table = seedWalkingTable();
const [first, second] = table.places;

describe('The travel stand-in', () => {
  it('throws for a pair it does not hold, as before, when it walks nothing', () => {
    const travel = new FixtureTravel();
    expect(() => travel.travel(first?.id ?? '', second?.id ?? '')).toThrow('The travel fixture has no way');
  });

  it("walks a pair it does not hold as the product's walking table gives it", () => {
    const travel = new FixtureTravel();
    travel.walkWhereMissing(table);
    const seconds = table.placeToPlace[0]?.[1];
    expect(seconds).toBeDefined();
    expect(travel.travel(first?.id ?? '', second?.id ?? '')).toEqual({ seconds, mode: 'walk' });
    expect(travel.walkingSeconds(first?.id ?? '', second?.id ?? '')).toBe(seconds);
  });

  it('still throws for a Place the walking table does not know', () => {
    const travel = new FixtureTravel();
    travel.walkWhereMissing(table);
    expect(() => travel.travel(first?.id ?? '', '00000000-0000-4000-8000-000000000000')).toThrow();
  });
});

describe('choosePlan in the scorer', () => {
  const chosen = call('choosePlan', { number: 1 }, { result: 'chosen', number: 1, restaurant: '학생회관식당' });

  it('is a lookup whose plan chosen is found, and a plan not listed none', () => {
    expect(roleOf('choosePlan')).toBe('lookup');
    expect(outcomeOf(chosen)).toBe('found');
    expect(outcomeOf(call('choosePlan', { restaurant: '자하연식당' }, { result: 'notListed' }))).toBe('none');
  });

  it('reads the reply of a plan chosen as TOOL', () => {
    const score = scoreTurn(
      turn({ steps: [[chosen]], text: '1번 학생회관식당으로 골랐어요.' }),
      expectOf({ actions: ['TOOL'], tools: { required: ['choosePlan'] } }),
      names,
    );
    expect(score).toMatchObject({ action: 'TOOL', passed: true });
  });
});
