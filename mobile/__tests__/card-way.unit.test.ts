/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { type TapAnswer, useTapAnswer } from '@/features/assistant/use-tap-answer';
import type { CardView } from '@/features/map/adapter';
import { shuttleWayOf, useCardWay } from '@/screens/main/use-card-way';
import type * as CardWaySupport from './support/card-way';
import {
  ALIGHT,
  ASKING,
  BOARD,
  BY_SHUTTLE,
  CLASS,
  FAILED,
  HERE,
  leaveScreen,
  NO_PLACE,
  NO_WAY,
  ON_FOOT,
  SHUTTLE,
  WALK,
} from './support/card-way';

// A card's "길찾기" on the everyday map (the owner's phone, 2026-12-14): a class's card walked to 301동 while the
// building's own card, and the Assistant, took the shuttle. One rule for both (the owner, 2026-12-17): the main server
// is asked the way when the card opens, and the press draws that way once.

jest.mock('@/features/assistant/use-tap-answer');
jest.mock('expo-router', () => jest.requireActual<typeof CardWaySupport>('./support/card-way').router);

function answers(answer: TapAnswer): void {
  jest.mocked(useTapAnswer).mockReturnValue(answer);
}

// The card open, with the main server's answer as it stands.
async function opened(
  shown: CardView,
  answer: TapAnswer,
): Promise<{ press: () => Promise<void>; comes: (next: TapAnswer) => Promise<void>; routeTo: jest.Mock }> {
  answers(answer);
  const routeTo = jest.fn((_target: unknown) => true);
  const { result, rerender } = await renderHook(() => useCardWay({ routeTo }, shown));
  return {
    routeTo,
    press: async (): Promise<void> => {
      await act(() => {
        result.current();
      });
    },
    comes: async (next): Promise<void> => {
      answers(next);
      await rerender({});
    },
  };
}

const drawn = (routeTo: jest.Mock): unknown[] => routeTo.mock.calls.map(([target]: unknown[]) => target);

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

describe('a card that opens', () => {
  it('asks the main server the way to its Place, as a press on the building does', async () => {
    await opened(CLASS, ASKING);

    expect(useTapAnswer).toHaveBeenLastCalledWith({ kind: 'place', placeId: 'p301' });
  });

  it('asks nothing when it names no Place', async () => {
    await opened(NO_PLACE, ASKING);

    expect(useTapAnswer).toHaveBeenLastCalledWith(null);
  });
});

describe("a card's 길찾기 once the answer came", () => {
  it('draws the shuttle way at once, with no walk before it', async () => {
    const card = await opened(CLASS, SHUTTLE);

    await card.press();

    expect(drawn(card.routeTo)).toEqual([shuttleWayOf(CLASS, BY_SHUTTLE)]);
  });

  it.each([
    ['the way takes no shuttle', WALK],
    ['the answer gives no way', NO_WAY],
    ['the answer failed', FAILED],
  ])('draws the walk when %s', async (_when, answer) => {
    const card = await opened(CLASS, answer);

    await card.press();

    expect(drawn(card.routeTo)).toEqual([CLASS]);
  });

  it('draws the walk for a card that names no Place, without waiting', async () => {
    const card = await opened(NO_PLACE, ASKING);

    await card.press();

    expect(drawn(card.routeTo)).toEqual([NO_PLACE]);
  });

  it('draws the same way again on a second press, which only brings it into view', async () => {
    const card = await opened(CLASS, SHUTTLE);

    await card.press();
    await card.press();

    const way = shuttleWayOf(CLASS, BY_SHUTTLE);
    expect(drawn(card.routeTo)).toEqual([way, way]);
  });
});

describe("a card's 길찾기 pressed before the answer came", () => {
  it('is held, and draws the way once the answer comes', async () => {
    const card = await opened(CLASS, ASKING);

    await card.press();
    expect(card.routeTo).not.toHaveBeenCalled();
    await card.comes(SHUTTLE);

    expect(drawn(card.routeTo)).toEqual([shuttleWayOf(CLASS, BY_SHUTTLE)]);
  });

  it('draws the walk once the answer fails', async () => {
    const card = await opened(CLASS, ASKING);

    await card.press();
    await card.comes(FAILED);

    expect(drawn(card.routeTo)).toEqual([CLASS]);
  });

  it('draws once for several presses', async () => {
    const card = await opened(CLASS, ASKING);

    await card.press();
    await card.press();
    await card.comes(WALK);

    expect(drawn(card.routeTo)).toEqual([CLASS]);
  });

  it('draws nothing when the screen was left before the answer came', async () => {
    const card = await opened(CLASS, ASKING);

    await card.press();
    await act(() => {
      leaveScreen();
    });
    await card.comes(SHUTTLE);

    expect(card.routeTo).not.toHaveBeenCalled();
  });
});
