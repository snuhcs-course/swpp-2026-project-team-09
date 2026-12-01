/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { dragBody, laySheet } from '../support/sheet-swipe';

import { BottomSheet } from '@/design-system/bottom-sheet';
import { SheetScroll } from '@/design-system/sheet-scroll';
import { color, space } from '@/design-system/tokens';

// P06 ticket 53, the user's report on the 행사 tab's event sheet (2026-11-28): every sheet has a head closed by a thin
// rule under its handle, which drags the sheet as the handle does, and its body hands a pull down over to the sheet
// once its content's scroll is at the top, as the Assistant's answer card does. A body that does not scroll is pulled
// anywhere; a body of wheels takes no pull.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const LABEL = '행사';

async function renderSheet(onClose: () => void, pullBody?: boolean): Promise<void> {
  await render(
    <BottomSheet
      head={<Text accessibilityRole="header">기후·환경경제학 세미나</Text>}
      label={LABEL}
      onClose={onClose}
      open
      pullBody={pullBody}
    >
      <SheetScroll testID="sheet-content">
        <Text>설명</Text>
      </SheetScroll>
    </BottomSheet>,
  );
  await laySheet(LABEL, 400);
}

async function scrollTo(y: number): Promise<void> {
  await fireEvent.scroll(screen.getByTestId('sheet-content'), { nativeEvent: { contentOffset: { x: 0, y } } });
}

const HEAD = <Text accessibilityRole="header">기후·환경경제학 세미나</Text>;

function Sheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactElement;
}): ReactElement {
  return (
    <BottomSheet head={HEAD} label={LABEL} onClose={onClose} open={open}>
      {children}
    </BottomSheet>
  );
}

const LONG = (
  <SheetScroll testID="sheet-content">
    <Text>설명</Text>
  </SheetScroll>
);
const SHORT = <Text>짧은 설명</Text>;

describe('the head', () => {
  it('stands under the handle, closed by a thin rule in the border colour', async () => {
    await renderSheet(jest.fn<void, []>());

    expect(screen.getByTestId('sheet-head')).toContainElement(
      screen.getByRole('header', { name: '기후·환경경제학 세미나' }),
    );
    expect(screen.getByTestId('sheet-rule')).toHaveStyle({
      height: StyleSheet.hairlineWidth,
      backgroundColor: color.border,
    });
  });
});

describe('a sheet with no head', () => {
  it('draws no rule under its handle', async () => {
    await render(
      <BottomSheet label="시간표 읽기" onClose={jest.fn<void, []>()} open>
        <Text>읽는 중</Text>
      </BottomSheet>,
    );

    expect(screen.getByTestId('sheet-handle')).toBeVisible();
    expect(screen.queryByTestId('sheet-rule')).toBeNull();
  });
});

describe("the body's pull", () => {
  it('closes the sheet by a pull down while the content is at its top', async () => {
    const onClose = jest.fn<void, []>();
    await renderSheet(onClose);

    await dragBody(150);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves the sheet while the content is scrolled, and takes it again once the content is back at its top', async () => {
    const onClose = jest.fn<void, []>();
    await renderSheet(onClose);

    await scrollTo(200);
    await dragBody(150);
    expect(onClose).not.toHaveBeenCalled();

    await scrollTo(0);
    await dragBody(150);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the sheet open on a pull up', async () => {
    const onClose = jest.fn<void, []>();
    await renderSheet(onClose);

    await dragBody(-150);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('is none on a sheet of wheels', async () => {
    await renderSheet(jest.fn<void, []>(), false);

    expect(() => getByGestureTestId('sheet-body-drag')).toThrow();
  });
});

// P06 ticket 126: the scroll the last content left behind kept every pull on the next one from the sheet.
describe("the body's pull after a scroll", () => {
  it('takes the sheet on content that cannot scroll, opened after scrolled content was closed', async () => {
    const onClose = jest.fn<void, []>();
    const { rerender } = await render(
      <Sheet onClose={onClose} open>
        {LONG}
      </Sheet>,
    );
    await laySheet(LABEL, 400);
    await scrollTo(200);

    await rerender(
      <Sheet onClose={onClose} open={false}>
        {LONG}
      </Sheet>,
    );
    await rerender(
      <Sheet onClose={onClose} open>
        {SHORT}
      </Sheet>,
    );
    await laySheet(LABEL, 400);
    await dragBody(150);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("the body's pull while the content stays", () => {
  it('keeps the scroll through a render of the open sheet that keeps its content', async () => {
    const onClose = jest.fn<void, []>();
    const { rerender } = await render(
      <Sheet onClose={onClose} open>
        {LONG}
      </Sheet>,
    );
    await laySheet(LABEL, 400);
    await scrollTo(200);

    await rerender(
      <Sheet onClose={onClose} open>
        {LONG}
      </Sheet>,
    );
    await dragBody(150);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('takes the sheet once the scrolled list gives way to an empty state while open', async () => {
    const onClose = jest.fn<void, []>();
    const { rerender } = await render(
      <Sheet onClose={onClose} open>
        {LONG}
      </Sheet>,
    );
    await laySheet(LABEL, 400);
    await scrollTo(200);

    await rerender(
      <Sheet onClose={onClose} open>
        {SHORT}
      </Sheet>,
    );
    await dragBody(150);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('where the content stops', () => {
  it('counts a last offset under a point as the top', async () => {
    const onClose = jest.fn<void, []>();
    await renderSheet(onClose);

    await scrollTo(0.4);
    await dragBody(150);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the offset a drag or a fling of the content ends at', async () => {
    const onClose = jest.fn<void, []>();
    await renderSheet(onClose);
    const content = screen.getByTestId('sheet-content');

    await scrollTo(200);
    await fireEvent(content, 'scrollEndDrag', { nativeEvent: { contentOffset: { x: 0, y: 0 } } });
    await dragBody(150);
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent(content, 'momentumScrollEnd', { nativeEvent: { contentOffset: { x: 0, y: 120 } } });
    await dragBody(150);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// P06 ticket 126, the user's report on the 행사 tab's 모집 중인 파티 (2026-11-30): a body whose content starts with rows
// divided by lines starts right at the rule, as the rows follow each other; any other body under a head keeps its room.
describe("the body's top under the head", () => {
  it('keeps room for content that is no list of rows', async () => {
    await render(
      <Sheet onClose={jest.fn<void, []>()} open>
        {SHORT}
      </Sheet>,
    );

    expect(screen.getByTestId('sheet-body')).toHaveStyle({ paddingTop: space[3] });
  });

  it('is the rule itself for rows', async () => {
    await render(
      <BottomSheet head={HEAD} label={LABEL} onClose={jest.fn<void, []>()} open rows>
        {SHORT}
      </BottomSheet>,
    );

    expect(screen.getByTestId('sheet-body')).toHaveStyle({ paddingTop: 0 });
  });
});
