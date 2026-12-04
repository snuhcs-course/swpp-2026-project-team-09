/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { saysNothing, SERVER_SENTENCE } from '../eval/checks.ts';
import { foundAlone } from '../eval/answered.ts';
import { argsMatch, outcomeOf, roleOf } from '../eval/normalise.ts';
import { FIXED_SENTENCE } from '../src/assistant/wordless-reply.js';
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

// Three more faults of the evaluation, found by the run after the travel fix (eval/i5/README.md, "Faults of the
// evaluation"): a number the model wrote as a string, the server's sentence in place of no words, and
// leaveClassesOut's answer.
describe('The scorer after the second run', () => {
  it('reads a number written as a string as the server does', () => {
    expect(argsMatch('planMeal', { maxPrice: 5000 }, { maxPrice: '5000' }, names)).toBe(true);
    expect(argsMatch('planMeal', { maxPrice: 5000 }, { maxPrice: '5,000원' }, names)).toBe(true);
    expect(argsMatch('planMeal', { maxPrice: 5000 }, { maxPrice: '6000' }, names)).toBe(false);
    expect(argsMatch('planMeal', { meal: 'lunch' }, { meal: 'lunch' }, names)).toBe(true);
  });

  it('takes the sentence the server writes in place of no words as no words', () => {
    expect(SERVER_SENTENCE).toBe(FIXED_SENTENCE);
    expect(saysNothing('')).toBe(true);
    expect(saysNothing(FIXED_SENTENCE)).toBe(true);
    expect(saysNothing('오늘 점심은 제육볶음이에요.')).toBe(false);
  });

  it('reads a resolver that found what was asked, answered in words, as TOOL, and nothing else as before', () => {
    const hours = call('findLibrarySpace', { words: '8층 정숙 열람실' }, { result: 'found', spaces: [] });
    expect(foundAlone([hours])).toBe(true);
    expect(foundAlone([])).toBe(false);
    expect(foundAlone([hours, call('proposeLibraryBooking', {}, { result: 'refused' })])).toBe(false);
    const score = scoreTurn(
      turn({ steps: [[hours]], text: '23:00에 닫아요.' }),
      expectOf({ actions: ['TOOL'], tools: { required: ['findLibrarySpace'] } }),
      names,
    );
    expect(score).toMatchObject({ action: 'TOOL', passed: true });
  });

  it("reads a drawing lookup's none said in words as TOOL", () => {
    expect(roleOf('restaurantHours')).toBe('lookup');
    const none = call('restaurantHours', { restaurant: '학생회관식당' }, { result: 'none', reason: 'no menu' });
    const score = scoreTurn(
      turn({ steps: [[none]], text: '아직 메뉴가 올라오지 않아 운영 시간을 확인할 수 없어요.' }),
      expectOf({ actions: ['TOOL'], tools: { required: ['restaurantHours'] }, text: { mentions: [['아직']] } }),
      names,
    );
    expect(score).toMatchObject({ action: 'TOOL', passed: true });
  });

  it('reads the Classes leaveClassesOut left out as its answer', () => {
    const leftOut = call('leaveClassesOut', { date: '2026-11-04', skipClasses: ['13:00'] }, { result: 'leftOut' });
    expect(outcomeOf(leftOut)).toBe('found');
    const score = scoreTurn(
      turn({ steps: [[leftOut]], text: '오늘 1시 수업을 뺐어요.' }),
      expectOf({ actions: ['TOOL'], tools: { required: ['leaveClassesOut'] } }),
      names,
    );
    expect(score).toMatchObject({ action: 'TOOL', passed: true });
  });
});
