/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, Text } from 'react-native';
import { text } from '@/design-system';
import type { Level } from '@/screens/main/answer/card-levels';
import { FrameCard } from '@/screens/main/answer/frame-card';

// The band at low (P05 ticket 122): over a footer without a main button, the band under the content's last whole line
// of words covers the rest in the sheet's colour, so that no line shows cut in half (P04 ticket 63). PR 953's picture
// of a refusal at the phone's font size of 1.3: three offer cells of two lines under one line of words came short of
// the footer, yet the band hid their bottom edge. A content that ends above the fade shows whole, with no band.
// Expected values: the meal answer's footer of 132 and the input's alone of 74 (`frame-card-sheet.unit`), the content's
// top padding of 12 and the fade of 12; a content of 1000 is taller than every step.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => false,
  useMotionAllowed: (): boolean => true,
  useReduceMotionSetting: (): boolean => false,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: (): object => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const BAR_ROOM = 132;
const BARE_ROOM = 12 + 50 + 12;
const FADE = 12;
const SCALE = 1.3;
const LINE = text.bodyLg.lineHeight * SCALE;
// What low shows over the input alone: two lines and the fade over the meal answer's footer, and the main button's row.
const ABOVE = 12 + 2 * LINE + FADE + BAR_ROOM - BARE_ROOM;

function setFontScale(fontScale: number): void {
  Dimensions.set({
    window: { ...Dimensions.get('window'), fontScale },
    screen: { ...Dimensions.get('screen'), fontScale },
  });
}

function card(level: Level): React.ReactElement {
  return (
    <FrameCard
      barRoom={BARE_ROOM}
      onClose={jest.fn<undefined, []>()}
      onHeight={jest.fn<undefined, [number]>()}
      raising={{ level, setLevel: jest.fn<undefined, [Level]>(), close: jest.fn<undefined, []>() }}
      stageHeight={800}
      testID="card"
    >
      <Text>심심해</Text>
    </FrameCard>
  );
}

async function showAtLow(content: number): Promise<void> {
  await render(card('low'));
  await fireEvent(screen.getByTestId('card-parts', { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: content - 12 } },
  });
  await act(() => {
    jest.advanceTimersByTime(1000);
  });
}

beforeEach(async () => {
  jest.useFakeTimers();
  setFontScale(SCALE);
  await AsyncStorage.clear();
});

afterEach(() => {
  setFontScale(1);
  jest.useRealTimers();
});

// Partitions: a content that ends above the fade, though under the last whole line of words; one taller than low.
describe('the band at low over a footer without a main button', () => {
  it('stands over no content that ends above the fade: a line and offer cells of two lines show whole', async () => {
    // A line of words, the gap of 12, and offer cells of two lines (2 × 20 at the scale, and 8).
    const content = 12 + LINE + 12 + 2 * text.label.lineHeight * SCALE + 8;
    expect(content).toBeLessThanOrEqual(ABOVE - FADE);
    // It reaches under the last whole line of words, where the band stands over a longer content.
    expect(content).toBeGreaterThan(12 + Math.floor((ABOVE - 12 - FADE) / LINE) * LINE);
    await showAtLow(content);

    expect(screen.queryByTestId('answer-card-band')).toBeNull();
  });

  it('stands under the last whole line of a content taller than low', async () => {
    await showAtLow(1000);

    expect(screen.getByTestId('answer-card-band')).toBeOnTheScreen();
  });
});
