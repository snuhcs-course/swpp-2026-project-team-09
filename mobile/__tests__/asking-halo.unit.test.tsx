/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { AskingHalo, color } from '@/design-system';
import { inView, type MapCamera, type MarkerImage } from '@/map';
import { AskingLayer } from '@/screens/main/asking-layer';
import { markBox } from '@/screens/main/use-things';
import { HALL } from './support/map-sources';

// The breathing halo of a mark that asks for the User's answer (A04 ticket 22) keeps its mark's shape (P06-127): it lies
// around the mark's own box, centred on its place, a round, a named tag's capsule or a group's pill, and it breathes the
// same distance out of every side. Partitions: a round near and far, a capsule whose width follows its name, a pill;
// the breath at its start, its full and back, and standing still.

let mockMotion = false;
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => !mockMotion,
  useMotionAllowed: (): boolean => mockMotion,
  useReduceMotionSetting: (): boolean => !mockMotion,
}));

const SIZE = { width: 390, height: 844 };
const CAMERA: MapCamera = { centre: HALL, zoom: 16 };

describe("a named tag's halo", () => {
  // P06-127: a named tag sits on its middle, so its box is its capsule, whatever the name's width, centred on its place.
  // P06-129: its picture holds the capsule and the picture's clear room alone, 12 at every side.
  it('lies around its capsule, centred on its place', async () => {
    const image: MarkerImage = {
      look: 'party:dot:asks:label="물리 실험"',
      view: { kind: 'party', form: 'dot', asks: true, label: '물리 실험' },
      uri: 'file:///a.png',
      width: 121,
      height: 56,
      anchor: { x: 0.5, y: 0.5 },
    };
    const box = markBox(image) ?? { width: 0, height: 0 };
    const named = [{ id: 'invitation:i2', position: HALL, ink: color.snuBlue, box }];
    await render(<AskingLayer camera={CAMERA} marks={named} moving={false} size={SIZE} />);
    const at = inView(HALL, CAMERA, SIZE);

    expect(screen.getByTestId('asking-halo-invitation:i2')).toHaveStyle({
      left: at.x - 48.5,
      top: at.y - 16,
      width: 97,
      height: 32,
    });
  });
});

// The emulator, 2026-11-30: a breath eased inside an interpolation of the native driver threw "Interpolation property
// 'easing' is not supported". The breath runs on the UI thread with each half eased.
afterEach(() => {
  mockMotion = false;
  jest.useRealTimers();
});

describe('the breath of a halo', () => {
  it("is a glow around the mark's own shape, a round or a pill, never over it", async () => {
    await render(<AskingHalo height={32} ink={color.snuBlue} testID="halo" width={70} />);
    const raw: unknown = screen.getByTestId('halo').props.style;
    const style = StyleSheet.flatten<ViewStyle>(Array.isArray(raw) ? raw : [raw]);

    expect(style).toMatchObject({ backgroundColor: 'transparent', borderRadius: Number(style.height) / 2 });
    expect(new Set(outOf(style, 70, 32).sides).size).toBe(1);
    expect(typeof style.boxShadow === 'string' ? style.boxShadow : '').toMatch(/^0 0 \d+px \d+px /u);
  });
});

describe("the reach of a halo's breath", () => {
  // P06-127, the owner's phone on 2026-11-30: a named 파티 tag's halo stood off its capsule. It grew by a share of its size,
  // 1.08 times, which is 1.3 out of a round's every side but 3.9 out of a capsule 97 wide's ends and 1.3 out of its top
  // and bottom: a clear gap at the ends, the glow no longer the capsule's shape. It now grows the same 1.28 out of every
  // side, a round's growth as before, whatever its width.
  it.each([
    ['a round', 32, 32],
    ["a named tag's capsule", 97, 32],
    ["a group's pill", 70, 32],
    ['a far round', 24, 24],
  ])('grows the same 1.28 out of every side of %s and brightens from .55 to 1 in 1.3 s, and back', async (_, w, h) => {
    mockMotion = true;
    jest.useFakeTimers();
    await render(<AskingHalo height={h} ink={color.snuBlue} testID="halo" width={w} />);

    expect(outOf(getAnimatedStyle(screen.getByTestId('halo')), w, h)).toEqual({ opacity: 0.55, sides: [0, 0, 0, 0] });
    await act(() => {
      jest.advanceTimersByTime(1300);
    });
    expect(outOf(getAnimatedStyle(screen.getByTestId('halo')), w, h)).toEqual({
      opacity: 1,
      sides: [1.28, 1.28, 1.28, 1.28],
    });
    expect(getAnimatedStyle(screen.getByTestId('halo'))).toMatchObject({ borderRadius: h / 2 + 1.28 });
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(outOf(getAnimatedStyle(screen.getByTestId('halo')), w, h)).toEqual({ opacity: 0.55, sides: [0, 0, 0, 0] });
  });

  it('stands still while the phone asks for less motion', async () => {
    jest.useFakeTimers();
    await render(<AskingHalo height={32} ink={color.snuBlue} testID="halo" width={32} />);
    const still = getAnimatedStyle(screen.getByTestId('halo'));
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(getAnimatedStyle(screen.getByTestId('halo'))).toEqual(still);
  });
});

const numberOr = (value: unknown, fallback: number): number => (typeof value === 'number' ? value : fallback);
const hundredths = (value: number): number => Math.round(value * 100) / 100;

// The part of a style that places and sizes a box, as a view's or an animated one's.
interface BoxStyle {
  transform?: unknown;
  width?: unknown;
  height?: unknown;
  left?: unknown;
  top?: unknown;
  opacity?: unknown;
}

function scaleOf({ transform }: BoxStyle): number {
  const parts: unknown[] = Array.isArray(transform) ? transform : [];
  const scaled = parts.find(
    (part): part is { scale: number } => typeof part === 'object' && part !== null && 'scale' in part,
  );
  return numberOr(scaled?.scale, 1);
}

// How far a halo's glow box stands out of the mark's box on each side, left, top, right and bottom, in hundredths, and
// its opacity, from its animated style. A box scaled about its middle stands out as far as it grew past each side.
function outOf(style: BoxStyle, width: number, height: number): { opacity: unknown; sides: number[] } {
  const scale = scaleOf(style);
  const boxWidth = numberOr(style.width, width);
  const boxHeight = numberOr(style.height, height);
  const left = -numberOr(style.left, 0) + (boxWidth * scale - boxWidth) / 2;
  const top = -numberOr(style.top, 0) + (boxHeight * scale - boxHeight) / 2;
  const sides = [left, top, boxWidth * scale - width - left, boxHeight * scale - height - top];
  return { opacity: style.opacity, sides: sides.map((side) => hundredths(side)) };
}
