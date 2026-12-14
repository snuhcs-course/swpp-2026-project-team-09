/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type { LookupAction } from '@/api/lookup-types';
import { usePlaceGuide } from '@/features/assistant/use-place-guide';
import type { CardView } from '@/features/map/adapter';
import { shuttleWayOf, useCardWay } from '@/screens/main/use-card-way';

// A card's "길찾기" on the everyday map (the owner's phone, 2026-12-14): a class's card walked to 301동 while the
// building's own card, and the Assistant, took the shuttle. One rule: the walk at once, then the main server's way.

jest.mock('@/features/assistant/use-place-guide');

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;
type Answer = () => Promise<GuideAction | null>;

const HERE = { latitude: 37.4591, longitude: 126.9519 };
const BOARD = { placeId: 'stop-a', label: '자연대 정류장', latitude: 37.4597, longitude: 126.9512 };
const ALIGHT = { placeId: 'stop-b', label: '302동 정류장', latitude: 37.4489, longitude: 126.9524 };
const PLACE = { placeId: 'p301', label: '301동', latitude: 37.45, longitude: 126.9527 };
const BY_SHUTTLE: GuideAction = { kind: 'guide', to: PLACE, ride: { board: BOARD, alight: ALIGHT } };
const ON_FOOT: GuideAction = { kind: 'guide', to: PLACE };

const CLASS: CardView = {
  id: 'class:q1',
  kind: 'class',
  mark: { type: 'place', place: 'class' },
  marker: { name: '강의 · 고급컴퓨터구조', short: '고급컴퓨터구조', count: 0, minutesOld: null },
  subLabel: '강의',
  title: '고급컴퓨터구조',
  lines: [],
  primary: { label: '길찾기', action: 'route' },
  secondary: null,
  position: HERE,
  placeId: 'p301',
};
const NO_PLACE: CardView = { ...CLASS, id: 'class:q2' };
delete NO_PLACE.placeId;

const byShuttle: Answer = () => Promise.resolve(BY_SHUTTLE);
const onFoot: Answer = () => Promise.resolve(ON_FOOT);
const none: Answer = () => Promise.resolve(null);
const failing: Answer = () => Promise.reject(new Error('no answer'));

function asked(answer: Answer): jest.Mock {
  const guideTo = jest.fn(answer);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  return guideTo;
}

function noop(): void {
  // Replaced by the promise's resolve.
}

// Presses the card's 길찾기 and lets the answer come.
async function pressed(routeTo: jest.Mock, shown: CardView): Promise<void> {
  const { result } = await renderHook(() => useCardWay({ routeTo }));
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

describe("a card closed before its way's answer came", () => {
  it('draws nothing more', async () => {
    const waiting: { answer: (guide: GuideAction) => void } = { answer: noop };
    asked(
      () =>
        new Promise((resolve) => {
          waiting.answer = resolve;
        }),
    );
    const routeTo = jest.fn(() => true);
    const { result, unmount } = await renderHook(() => useCardWay({ routeTo }));

    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
    });
    await unmount();
    await act(async () => {
      waiting.answer(BY_SHUTTLE);
      await Promise.resolve();
    });

    expect(routeTo).toHaveBeenCalledTimes(1);
  });
});
