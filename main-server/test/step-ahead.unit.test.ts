/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayItem } from '../src/assistant/free-time/free-time.js';
import { type PersonConstraint } from '../src/assistant/dto/answer.dto.js';
import { conditionsOf } from '../src/assistant/gathering/plan-conditions.js';
import { movedStepSentence } from '../src/assistant/steps/plan-steps.js';
import { aroundOf, withStepAhead } from '../src/assistant/steps/step-ahead.js';
import { at, DATE, HALL, KWANJEONG, stepOf } from './steps-fixtures.js';

// A step's leave-by as the planners read it, and the sentence of a step planned again for the steps around it (moved
// out of steps-leave-by.unit, which holds how the steps set it).

const leaveByAt = (time: string, placeId: string): PersonConstraint => ({
  kind: 'leaveBy',
  time,
  placeId,
  source: 'step',
});

describe('A leave-by of a step, as the planners read it', () => {
  const event: PersonConstraint = leaveByAt('13:30', HALL.placeId);

  it('is an item of the asker’s day at the step’s Place, from its start to the end of the day', () => {
    const own: DayItem[] = [];
    const [item] = withStepAhead(own, [event], DATE);

    expect(item).toMatchObject({ placeId: HALL.placeId, isClass: false, start: new Date(at('13:30')) });
    expect(item?.end.getTime()).toBeGreaterThan(new Date(at('23:00')).getTime());
  });

  it('is no leave-by of the place itself, which would leave no time to walk', () => {
    expect(conditionsOf([event], DATE)).toEqual({});
    expect(conditionsOf([{ kind: 'leaveBy', time: '14:00', source: 'asker' }], DATE).leaveBy).toEqual(
      new Date(at('14:00')),
    );
  });

  it('leaves a day with none as it is', () => {
    const own: DayItem[] = [];

    expect(withStepAhead(own, [{ kind: 'notBefore', time: '12:00', source: 'step' }], DATE)).toBe(own);
  });
});

describe('The sentence of a step planned again', () => {
  const none = stepOf({
    kind: 'meal',
    title: '점심',
    place: null,
    status: 'not-done',
    reason: '시간 안에 다녀올 수 있는 식당이 없어요',
  });
  const now = new Date(at('09:00'));

  it.each([
    [[], '점심은 앞 일정에 맞춰 다시 짜 보니 시간 안에 다녀올 수 있는 식당이 없어요.'],
    [[leaveByAt('13:30', HALL.placeId)], '점심은 뒤 일정에 맞춰 다시 짜 보니 시간 안에 다녀올 수 있는 식당이 없어요.'],
    [
      [{ kind: 'from', placeId: KWANJEONG.placeId, source: 'step' } as const, leaveByAt('13:30', HALL.placeId)],
      '점심은 앞뒤 일정에 맞춰 다시 짜 보니 시간 안에 다녀올 수 있는 식당이 없어요.',
    ],
  ])('fitted to %j reads "%s"', (constraints, sentence) => {
    expect(movedStepSentence(none, now, aroundOf(constraints))).toBe(sentence);
  });
});
