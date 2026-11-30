/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { FrameCard } from '@/screens/main/answer/frame-card';

// P06 ticket 134: reopened from "이어서 · …", the answer's sheet showed one frame about 50 video px taller than where
// it rests (the owner's recording of 2026-11-30 14:15, frames 49–53). Its place is a translation from where it is laid
// out, and both followed its header's height, counted 0 until measured after the first layout, while the phone lays
// the header out at 60 from the start: the measure moved the translation (on the UI thread) and the layout (by React's
// commit) by 60 each, a frame apart. The phone's order is laid out here: the content's height first, the header's
// after. Jest draws no frames; what it pins is where each commit places the sheet: where it rests, from the first.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => false,
  useMotionAllowed: (): boolean => true,
  useReduceMotionSetting: (): boolean => false,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: (): object => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const STAGE = 800;
const BAR_ROOM = 132;
const HEADER = 60;

function styleOf(id: string): ViewStyle {
  const style: unknown = getAnimatedStyle(screen.getByTestId(id));
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

function translateOf(id: string): number {
  const { transform } = styleOf(id);
  const shift: unknown = Array.isArray(transform) ? transform[0] : undefined;
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : Number.NaN;
}

// The top edge the sheet stands at, from the layout React holds and the translation on the UI thread. The phone lays
// the header out at its height from the first layout on, whatever the sheet has measured of it yet.
function drawn(): number {
  const style: unknown = screen.getByTestId('card-content').props.style;
  const { height } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  const room = typeof height === 'number' ? height : 0;
  return HEADER + room + BAR_ROOM - translateOf('card');
}

async function layout(id: string, height: number): Promise<void> {
  await fireEvent(screen.getByTestId(id, { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height } },
  });
}

// The phone's layout of the header or the content, reported to the sheet.
async function measure(part: string): Promise<void> {
  await (part === 'header' ? layout('card-top', HEADER) : layout('card-parts', 1000));
}

async function settle(): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(1000);
  });
}

function Sheet(): ReactElement {
  return (
    <FrameCard
      barRoom={BAR_ROOM}
      onClose={jest.fn<undefined, []>()}
      onHeight={jest.fn<undefined, [number]>()}
      raising={{ level: 'low', setLevel: jest.fn<undefined, []>(), close: jest.fn<undefined, []>() }}
      stageHeight={STAGE}
      testID="card"
    >
      <Text>관정도서관 7층 열람실은 오늘 23:00에 닫아서 지금은 좌석 현황을 볼 수 없어요.</Text>
    </FrameCard>
  );
}

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

// Partitions: the content measured before the header (the phone's order); the header before the content.
describe('the answer sheet as it opens', () => {
  it.each([
    ['content', 'header'],
    ['header', 'content'],
  ])('stands where it rests from its first commit, its %s laid out before its %s', async (first, second) => {
    const frames: number[] = [];
    await render(<Sheet />);
    frames.push(drawn());
    await measure(first);
    frames.push(drawn());
    await measure(second);
    frames.push(drawn());
    await settle();
    const rest = drawn();

    for (const top of frames) {
      expect(Math.abs(top - rest)).toBeLessThanOrEqual(1);
    }
  });
});
