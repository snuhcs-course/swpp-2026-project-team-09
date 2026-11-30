/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, renderHook } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Text } from 'react-native';
import { BottomSheet } from '@/design-system/bottom-sheet';
import { useBackToClose, useEdgeCloser } from '@/hooks/use-back-to-close';
import { holdBackButton } from '../support/back';

// PR 843's review: the 일정 sheet is hidden while the map it opened is in front, and the place sheet opens over it as
// the map is left, before the room is in front again. Back has to close the place sheet first: a hidden sheet keeps its
// place among the listeners and lets the press through, rather than being added again above the later one.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

afterEach(() => {
  jest.restoreAllMocks();
});

function Sheets({
  hidden,
  placeOpen,
  closed,
}: {
  hidden: boolean;
  placeOpen: boolean;
  closed: string[];
}): ReactElement {
  return (
    <>
      <BottomSheet
        hidden={hidden}
        label="일정 추가"
        onClose={() => {
          closed.push('일정');
        }}
        open
      >
        <Text>내용</Text>
      </BottomSheet>
      <BottomSheet
        label="장소"
        onClose={() => {
          closed.push('장소');
        }}
        open={placeOpen}
      >
        <Text>장소 검색</Text>
      </BottomSheet>
    </>
  );
}

describe('a sheet hidden while another screen is in front', () => {
  it('lets back through while hidden, and once shown again leaves the sheet opened meanwhile to close first', async () => {
    const back = holdBackButton();
    const closed: string[] = [];
    const { rerender } = await render(<Sheets closed={closed} hidden placeOpen={false} />);

    expect(await back()).toBe(false);

    await rerender(<Sheets closed={closed} hidden placeOpen />);
    await rerender(<Sheets closed={closed} hidden={false} placeOpen />);
    await back();

    expect(closed).toEqual(['장소']);
  });

  it('gives the swipe from the edge to the latest sheet that is not paused', async () => {
    const closed: string[] = [];
    await renderHook(() => {
      useBackToClose(true, () => {
        closed.push('아래');
      });
    });
    await renderHook(() => {
      useBackToClose(
        true,
        () => {
          closed.push('멈춤');
        },
        { paused: true },
      );
    });
    const { result } = await renderHook(() => useEdgeCloser());

    result.current?.();

    expect(closed).toEqual(['아래']);
  });
});
