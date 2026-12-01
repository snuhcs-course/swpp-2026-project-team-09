/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { space, text } from '@/design-system';
import { foldedTimeCardOf } from '@/screens/main/answer/card-caps';
import { HEADER_HEIGHT } from '@/screens/main/answer/card-header';
import type { Level } from '@/screens/main/answer/card-levels';
import { FrameCard } from '@/screens/main/answer/frame-card';
import { barRoomOver, OPEN_EDGE } from '@/screens/main/answer/frame-card-parts';
import { listsTop } from '@/screens/main/layout';

// The owner's phone on 2026-11-30: at low, a blank white strip stood between the meal answer's cut list and its main
// button, and again over a meal with a Friend's "만들고 초대 보내기", its third line of words cut at the floor's top and
// 16 of white under it. The room over a sheet's footer is the sheet's side margin, and the content runs into it under
// the fade, which ends at the footer's top: no plain white between the content and the button. The three steps' top
// edges stay where they were.
// Expected values: the meal answer's footer top at 120 (the input's 12 and 50, a gap of 8, the main button's row of
// 50), so the old room of 12 put the sheet's floor at 132; low's top edge over the screen's bottom was 132 + 12 + two
// lines of 24 + 12 = 204; middle 60% of the stage of 800; high under the folded time card.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => false,
  useMotionAllowed: (): boolean => true,
  useReduceMotionSetting: (): boolean => false,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: (): object => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const STAGE = 800;
const MEAL_FOOTER_TOP = 12 + 50 + 8 + 50;
const BARE_FOOTER_TOP = 12 + 50;
const LOW_TOP = 132 + 12 + 2 * text.bodyLg.lineHeight + 12;
// Middle and high count the header, which the sheet knows from its first render (P06 ticket 134); low's two lines do not.
const HEADER = HEADER_HEIGHT + space[2];
const MID_TOP = STAGE * 0.6 - HEADER;
const HIGH_TOP = STAGE - listsTop(0) - foldedTimeCardOf(1) - space[2] - HEADER;

function styleOf(id: string): ViewStyle {
  const style: unknown = screen.getByTestId(id, { includeHiddenElements: true }).props.style;
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

function translateOf(id: string): number {
  const style: unknown = getAnimatedStyle(screen.getByTestId(id));
  const { transform } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  const shift: unknown = Array.isArray(transform) ? transform[0] : undefined;
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : Number.NaN;
}

function card(level: Level, barRoom: number): React.ReactElement {
  return (
    <FrameCard
      barRoom={barRoom}
      onClose={jest.fn<undefined, []>()}
      onHeight={jest.fn<undefined, [number]>()}
      raising={{ level, setLevel: jest.fn<undefined, [Level]>(), close: jest.fn<undefined, []>() }}
      stageHeight={STAGE}
      testID="card"
    >
      <Text>둘 다 가까운 302동식당을 추천해요.</Text>
    </FrameCard>
  );
}

// The sheet's top edge over the stage's bottom: the floor's room and what of the scrolling part shows.
function topEdge(barRoom: number): number {
  return barRoom + Number(styleOf('card-content').height) - translateOf('card');
}

async function layTallContent(): Promise<void> {
  await fireEvent(screen.getByTestId('card-parts', { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1000 } },
  });
}

async function settle(): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(1000);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

// Partitions: the shared room; the meal answer's footer and one of the input alone, at each step.
describe('the room over a sheet’s footer', () => {
  it('is the sheet’s side margin, the content’s inset from the screen’s sides', async () => {
    await render(card('low', barRoomOver(MEAL_FOOTER_TOP)));

    expect(OPEN_EDGE).toBe(space[4]);
    expect(barRoomOver(MEAL_FOOTER_TOP)).toBe(MEAL_FOOTER_TOP + OPEN_EDGE);
    const content: unknown = screen.getByTestId('card-content').props.contentContainerStyle;
    expect(StyleSheet.flatten<ViewStyle>(Array.isArray(content) ? content : [content]).paddingHorizontal).toBe(
      OPEN_EDGE,
    );
  });

  it.each([
    ['the meal answer’s footer', MEAL_FOOTER_TOP],
    ['a footer of the input alone', BARE_FOOTER_TOP],
  ])('lays no strip over %s at low, the content running under the fade down to the footer', async (_, footerTop) => {
    const barRoom = footerTop + 16;
    await render(card('low', barRoom));
    await layTallContent();
    await settle();

    expect(screen.queryByTestId('answer-card-band')).toBeNull();
    // The floor hides the content from the footer's top down, and the fade fills the room over it.
    expect(styleOf('card-floor')).toMatchObject({ bottom: 0, height: footerTop });
    expect(styleOf('card-fade')).toMatchObject({ bottom: footerTop, height: OPEN_EDGE });
  });

  it('keeps low’s, middle’s, and high’s top edges where they were', async () => {
    const barRoom = MEAL_FOOTER_TOP + 16;
    const view = await render(card('low', barRoom));
    await layTallContent();
    await settle();
    expect(topEdge(barRoom)).toBe(LOW_TOP);

    await view.rerender(card('mid', barRoom));
    await settle();
    expect(topEdge(barRoom)).toBe(MID_TOP);

    await view.rerender(card('high', barRoom));
    await settle();
    expect(topEdge(barRoom)).toBe(HIGH_TOP);
  });
});

// Partitions: a content taller than low, fully scrolled.
describe('the end of a long content', () => {
  it('scrolls a long content’s end to the room’s top, clear of the fade', async () => {
    const barRoom = MEAL_FOOTER_TOP + 16;
    await render(card('low', barRoom));
    await layTallContent();
    await settle();

    const low = LOW_TOP - barRoom;
    const style: unknown = screen.getByTestId('card-content').props.contentContainerStyle;
    const { paddingBottom } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
    expect(paddingBottom).toBe(Number(styleOf('card-content').height) - low);
  });
});
