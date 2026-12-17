/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { usePlaceGuide } from '@/features/assistant/use-place-guide';
import type { CardView } from '@/features/map/adapter';
import { shuttleWayOf, useCardWay, useKeptWay } from '@/screens/main/use-card-way';
import type * as CardWaySupport from './support/card-way';
import {
  ALIGHT,
  type Answer,
  BOARD,
  BY_SHUTTLE,
  byShuttle,
  CLASS,
  failing,
  HERE,
  NO_PLACE,
  none,
  ON_FOOT,
  onFoot,
} from './support/card-way';

// A card's "길찾기" on the everyday map (the owner's phone, 2026-12-14): a class's card walked to 301동 while the
// building's own card, and the Assistant, took the shuttle. One rule: the walk at once, then the main server's way.

jest.mock('@/features/assistant/use-place-guide');
jest.mock('expo-router', () => jest.requireActual<typeof CardWaySupport>('./support/card-way').router);

function asked(answer: Answer): jest.Mock {
  const guideTo = jest.fn(answer);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  return guideTo;
}

// Presses the card's 길찾기 and lets the answer come.
async function pressed(routeTo: jest.Mock, shown: CardView): Promise<void> {
  const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
  await act(async () => {
    result.current(shown);
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("a card's way by the shuttle", () => {
  it("ends at the card's own point, by the ride the main server's way gives", () => {
    expect(shuttleWayOf(CLASS, BY_SHUTTLE)).toEqual({
      title: '고급컴퓨터구조',
      position: HERE,
      ride: {
        board: { latitude: BOARD.latitude, longitude: BOARD.longitude },
        alight: { latitude: ALIGHT.latitude, longitude: ALIGHT.longitude },
      },
    });
  });

  it('is none for a way on foot, and for no way', () => {
    expect(shuttleWayOf(CLASS, ON_FOOT)).toBeNull();
    expect(shuttleWayOf(CLASS, null)).toBeNull();
  });
});

describe("a card's 길찾기", () => {
  it('draws the walk at once, then the shuttle way of its Place', async () => {
    const guideTo = asked(byShuttle);
    const routeTo = jest.fn(() => true);

    await pressed(routeTo, CLASS);

    expect(guideTo).toHaveBeenCalledWith('p301');
    expect(routeTo).toHaveBeenCalledTimes(2);
    expect(routeTo).toHaveBeenNthCalledWith(1, CLASS);
    expect(routeTo).toHaveBeenNthCalledWith(2, shuttleWayOf(CLASS, BY_SHUTTLE));
  });

  it.each([
    ['the way takes no shuttle', onFoot],
    ['the answer gives no way', none],
    ['the answer fails', failing],
  ])('keeps the walk when %s', async (_when, answer) => {
    asked(answer);
    const routeTo = jest.fn(() => true);

    await pressed(routeTo, CLASS);

    expect(routeTo).toHaveBeenCalledTimes(1);
  });

  it('asks nothing for a card that names no Place, nor when the walk was not drawn', async () => {
    const guideTo = asked(byShuttle);

    await pressed(
      jest.fn(() => true),
      NO_PLACE,
    );
    await pressed(
      jest.fn(() => false),
      CLASS,
    );

    expect(guideTo).not.toHaveBeenCalled();
  });
});

// Presses the card's 길찾기 twice, each answer let in, and gives what was drawn, in order.
async function pressedTwice(first: Answer, second: Answer): Promise<unknown[]> {
  const guideTo = jest.fn<ReturnType<Answer>, [string]>().mockImplementationOnce(first).mockImplementationOnce(second);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  const routeTo = jest.fn((_target: unknown) => true);
  const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
  const press = async (): Promise<void> => {
    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
      await Promise.resolve();
    });
  };
  await press();
  await press();
  return routeTo.mock.calls.map(([target]) => target);
}

// The reviewer's find (2026-12-17): the second press drew the walk again over the shuttle way, and then the shuttle
// way again, so the line blinked and both were asked twice. The same way pressed again only comes into view (P06-189).
describe("a second press of a card's 길찾기", () => {
  it('brings the shuttle way into view again, with no walk in between', async () => {
    const way = shuttleWayOf(CLASS, BY_SHUTTLE);

    expect(await pressedTwice(byShuttle, byShuttle)).toEqual([CLASS, way, way, way]);
  });

  it('goes back to the walk when the shuttle is the way no more', async () => {
    const way = shuttleWayOf(CLASS, BY_SHUTTLE);

    expect(await pressedTwice(byShuttle, onFoot)).toEqual([CLASS, way, way, CLASS]);
  });
});
