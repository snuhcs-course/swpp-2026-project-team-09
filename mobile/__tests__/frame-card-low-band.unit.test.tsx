/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, Text } from 'react-native';
import { text } from '@/design-system';
import { lowBandOf } from '@/screens/main/answer/card-caps';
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

// The one rule both sheets use (`lowBandOf`, shared with the guide's sheet, P06 ticket 146). Partitions: no caps; a
// content that ends above the fade; a longer one; a first whole row told, ending above the last whole line and below it.
// Expected values: low 118 over a top padding of 12, the fade of 12, and a band of 10 under four lines of 24.
describe('lowBandOf', () => {
  const caps = { low: 118, band: 10 };
  const heights = { low: 118 };

  it('is none before the sheet is laid out', () => {
    expect(lowBandOf(null, null, { padTop: 12, natural: 50, lowEnd: null })).toBe(0);
  });

  it("is none over a content that ends above the fade, and the last whole line's band over a longer one", () => {
    expect(lowBandOf(caps, heights, { padTop: 12, natural: 118 - 12, lowEnd: null })).toBe(0);
    expect(lowBandOf(caps, heights, { padTop: 12, natural: 118 - 11, lowEnd: null })).toBe(10);
    expect(lowBandOf(caps, heights, { padTop: 12, natural: null, lowEnd: null })).toBe(10);
  });

  // #964's review: the band stands exactly under the row the content tells, never over part of it (with 6 left under
  // the row, the line band of 10 covered 4 of it).
  it('stands exactly under the first whole row the content tells', () => {
    expect(lowBandOf(caps, heights, { padTop: 12, natural: 60, lowEnd: 40 })).toBe(118 - 12 - 40);
    expect(lowBandOf(caps, heights, { padTop: 12, natural: 60, lowEnd: 100 })).toBe(118 - 12 - 100);
    // A told row that ends below low's room is cut by the footer whatever the band: none, so the line band does not
    // cover the place line above it (#967's review).
    expect(lowBandOf(caps, heights, { padTop: 12, natural: 200, lowEnd: 120 })).toBe(0);
  });
});
