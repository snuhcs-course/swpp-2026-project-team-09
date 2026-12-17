/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';

import { useGuideRoute } from '@/screens/main/tutorial/use-guide-route';

// #842's review: a guide's 길찾기 that drew nothing, the phone's place unknown, left a route drawn before it (a building
// card's) to be taken off when the guide closed (P06 ticket 91).

const PLACE = { title: '중앙도서관', position: { latitude: 37.4594, longitude: 126.9497 } };

// The padding the caller gives (`guideRoutePadding`), which the hook passes on.
const PADDING = { top: 288, right: 108, bottom: 312, left: 46 };

async function guideWith(
  draws: boolean,
): Promise<{ clear: jest.Mock; close: () => Promise<void>; go: () => Promise<void> }> {
  const clear = jest.fn<void, []>();
  const route = { routeTo: jest.fn<boolean, [typeof PLACE]>(() => draws), clear };
  const { result, rerender } = await renderHook(({ open }: { open: boolean }) => useGuideRoute(open, route, PADDING), {
    initialProps: { open: true },
  });
  return {
    clear,
    go: async () => {
      await act(() => {
        result.current(PLACE);
      });
    },
    close: async () => {
      await rerender({ open: false });
    },
  };
}

describe("a guide's 길찾기", () => {
  it('takes the route it drew with it when the guide closes', async () => {
    const guide = await guideWith(true);
    await guide.go();
    await guide.close();

    expect(guide.clear).toHaveBeenCalledTimes(1);
  });

  it('leaves a route it did not draw', async () => {
    const guide = await guideWith(false);
    await guide.go();
    await guide.close();

    expect(guide.clear).not.toHaveBeenCalled();
  });
});
