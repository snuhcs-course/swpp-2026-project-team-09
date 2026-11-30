/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { processColor, StyleSheet, type ViewStyle } from 'react-native';
import { pass, screen } from './support/app';
import { button, findButton, LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import {
  COMPASS_NEEDLE,
  FLAG_CLOTH,
  GUIDE_TILE_OFF,
  GUIDE_TILE_ON,
  openAsFreshman,
  PILL,
  pressAndWait,
  rowName,
} from './support/tutorial';
import { apiClient } from '@/api/client';
import { ApiError } from '@/api/errors';

// The 새내기 가이드 found again from the 편의기능 stack, not from 내 정보 (P06 ticket 124), against the mocks.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function tile(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('togglebutton', { name });
}

function drawsCompass(element: ReturnType<typeof screen.getByRole>): boolean {
  const needle = element.queryAll(({ props }) => props.d === COMPASS_NEEDLE).length > 0;
  const flag = element.queryAll(({ props }) => props.d === FLAG_CLOTH).length > 0;
  return needle && !flag;
}

// The tile turns the guide's layer on and off (P06 ticket 148, `guide-layer-switch.integration`); the chip opens the
// list.
describe('the 가이드 tile', () => {
  it('turns the guide on after a first read that failed, and its chip opens the content', async () => {
    const read = jest.spyOn(apiClient, 'getTutorial').mockRejectedValue(new ApiError(503, 'DOWN'));
    const user = await openMain();
    await pass(20000);
    read.mockRestore();
    await pressAndWait(user, LAYERS);

    await user.press(tile(GUIDE_TILE_OFF));
    await pass(500);
    await pressAndWait(user, LAYERS);
    await pressAndWait(user, PILL);

    expect(screen.queryByText('불러오지 못했어요')).toBeNull();
    expect(button(rowName('s-card'))).toBeVisible();
  });

  it("draws the guide's compass", async () => {
    const user = await openMain();
    await pressAndWait(user, LAYERS);

    expect(drawsCompass(tile(GUIDE_TILE_OFF))).toBe(true);
  });
});

// The guide's own colour, a rose on its soft ground (the user's choice of 2026-11-30): its marks, not navy.
const ROSE = '#C2357F';
const ROSE_SOFT = '#FCE8F1';

// The colours of the icons drawn inside an element, each once, as react-native-svg hands them to the native side.
function payloadOf(value: unknown): unknown {
  return typeof value === 'object' && value !== null && 'payload' in value ? value.payload : undefined;
}

function strokes(element: ReturnType<typeof screen.getByRole>): unknown[] {
  const groups = element.queryAll(({ props }) => payloadOf(props.stroke) !== undefined);
  return [...new Set(groups.map(({ props }) => payloadOf(props.stroke)))];
}

function asNative(hex: string): unknown {
  return processColor(hex);
}

describe("the guide's rose", () => {
  it('fills the tile while the guide is on, with white icon and words, as an ON layer is filled', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, LAYERS);

    const on = tile(GUIDE_TILE_ON);
    expect(on).toHaveStyle({ backgroundColor: ROSE });
    expect(StyleSheet.flatten<ViewStyle>([on.props.style]).boxShadow).toBeUndefined();
    expect(strokes(on)).toEqual([asNative('#FFFFFF')]);
    expect(within(on).getByText('ON')).toHaveStyle({ color: '#FFFFFF' });
  });

  it("draws the pill's compass in rose on its soft ground", async () => {
    await openAsFreshman();

    const pill = button(PILL);
    // The compass in rose; the chip's "›" is grey (P06 ticket 148).
    expect(strokes(pill)).toContain(asNative(ROSE));
    expect(
      pill.queryAll(({ props }) => StyleSheet.flatten<ViewStyle>([props.style]).backgroundColor === ROSE_SOFT),
    ).toHaveLength(1);
  });
});

describe('the pill', () => {
  it("draws the guide's compass, not the flag 퀘스트 draws", async () => {
    await openAsFreshman();

    expect(drawsCompass(button(PILL))).toBe(true);
  });
});

describe('내 정보', () => {
  it('has no 새내기 가이드 row', async () => {
    const user = await openMain();

    await user.press(screen.getByRole('tab', { name: '내 정보' }));
    await pass(500);

    expect(findButton('새내기 가이드')).toBeNull();
    expect(screen.queryByText('새내기 가이드')).toBeNull();
  });
});
