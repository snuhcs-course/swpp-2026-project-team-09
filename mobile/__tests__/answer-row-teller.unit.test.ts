/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { toldActionOf, type Which } from '@/screens/main/answer/told-action';
import type { ActSeen, ActStage } from '@/screens/main/library/act-stage';

// Of the cards that tell their actions to the one row over the input, the one on screen has it (PR 953's review): the
// latest reply's own offers, then the answer on screen's own card, then a card of the latest bubble, each the first
// that told among its like; a card of an earlier bubble that is not the answer on screen has none.

function told(teller: string, bubbleId: number, words: string, more: Partial<ActSeen> = {}): ActSeen {
  return {
    teller,
    bubbleId,
    words,
    disabled: false,
    danger: false,
    back: null,
    busy: false,
    secondary: null,
    forShown: false,
    turn: false,
    ...more,
  };
}

interface Stage {
  stage: ActStage;
  press: jest.Mock<undefined, [string?]>;
}

function stageOf(all: ActSeen[]): Stage {
  const press = jest.fn<undefined, [string?]>();
  const stage: ActStage = {
    seen: all[0] ?? null,
    all,
    tell: jest.fn<undefined, [string, number, unknown]>(),
    press,
    pressSecondary: jest.fn<undefined, [string?]>(),
    stepBack: jest.fn<undefined, [string?]>(),
  };
  return { stage, press };
}

// The row of the latest bubble `last`, none of the next reply on its way.
function rowOf({ stage }: Stage, last: number, which?: Which): ReturnType<typeof toldActionOf> {
  return toldActionOf(stage, last, false, which);
}

// Partitions: a booked seat's ticket of the latest bubble before an events step's card; a kept ticket of an earlier
// bubble before a refusal's offers; a room card kept under a later bubble alone.
describe('the row over the input, of several cards that tell', () => {
  it("is the answer on screen's card's, not a ticket of the latest bubble told first", () => {
    const given = stageOf([told('ticket', 9, '길찾기'), told('events', 7, '여기로', { forShown: true })]);

    const action = rowOf(given, 9);
    action?.onPress();

    expect(action?.words).toBe('여기로');
    expect(given.press).toHaveBeenCalledWith('events');
  });

  it("is the latest reply's own offers, not a kept card told first", () => {
    const given = stageOf([
      told('bookings', 4, '반납하기'),
      told('refusal', 9, '친구 추가', { forShown: true, turn: true }),
    ]);

    expect(rowOf(given, 9)?.words).toBe('친구 추가');
    expect(rowOf(given, 9, 'turn')?.words).toBe('친구 추가');
  });

  it("stays a room card's while it is on screen under a later bubble", () => {
    expect(rowOf(stageOf([told('room', 4, '예약하기', { forShown: true })]), 9)?.words).toBe('예약하기');
  });

  it('is none for a card of an earlier bubble that is not on screen', () => {
    const given = stageOf([told('ticket', 4, '길찾기')]);

    expect(rowOf(given, 9)).toBeNull();
    expect(rowOf(given, 9, 'turn')).toBeNull();
  });
});
