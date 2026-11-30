/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { processColor, StyleSheet, type ViewStyle } from 'react-native';
import { pass, screen } from './support/app';
import { AI_INPUT, button, findButton, LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { answered, startFresh } from './support/mocks';
import {
  COMPASS_NEEDLE,
  FLAG_CLOTH,
  GUIDE_TILE,
  HIDE_PILL,
  LIST,
  openAsFreshman,
  PILL,
  pressAndWait,
  rowName,
  type User,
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

async function openFromStack(user: User): Promise<void> {
  await pressAndWait(user, LAYERS);
  await pressAndWait(user, GUIDE_TILE);
}

async function closeList(user: User): Promise<void> {
  await user.press(within(screen.getByLabelText(LIST)).getByRole('button', { name: '닫기' }));
  await pass(500);
}

function drawsCompass(element: ReturnType<typeof screen.getByRole>): boolean {
  const needle = element.queryAll(({ props }) => props.d === COMPASS_NEEDLE).length > 0;
  const flag = element.queryAll(({ props }) => props.d === FLAG_CLOTH).length > 0;
  return needle && !flag;
}

describe('the 가이드 tile', () => {
  it('opens the list for a User who is not offered the guide, and puts no pill on the map', async () => {
    const user = await openMain();
    expect(findButton(PILL)).toBeNull();

    await openFromStack(user);
    expect(button(rowName('s-card'))).toBeVisible();
    await closeList(user);

    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
    expect(findButton(PILL)).toBeNull();
  });

  it("opens the list once the pill's ✕ put it away, and leaves the pill away", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, HIDE_PILL);

    await openFromStack(user);
    expect(within(screen.getByLabelText(LIST)).getByRole('button', { name: '생활' })).toBeSelected();
    await closeList(user);

    expect(findButton(PILL)).toBeNull();
    expect((await answered(apiClient.getTutorial())).state).toBe('stopped');
  });

  it('reads the content again after a first read that failed, without showing the old failure', async () => {
    const read = jest.spyOn(apiClient, 'getTutorial').mockRejectedValue(new ApiError(503, 'DOWN'));
    const user = await openMain();
    await pass(20000);
    read.mockRestore();

    await openFromStack(user);

    expect(screen.queryByText('불러오지 못했어요')).toBeNull();
    expect(button(rowName('s-card'))).toBeVisible();
  });

  it("draws the guide's compass", async () => {
    const user = await openMain();
    await pressAndWait(user, LAYERS);

    expect(drawsCompass(button(GUIDE_TILE))).toBe(true);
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
  it('fills the tile, with white icon and words, as an ON layer is filled', async () => {
    const user = await openMain();
    await pressAndWait(user, LAYERS);

    const tile = button(GUIDE_TILE);
    expect(tile).toHaveStyle({ backgroundColor: ROSE });
    expect(StyleSheet.flatten<ViewStyle>([tile.props.style]).boxShadow).toBeUndefined();
    expect(strokes(tile)).toEqual([asNative('#FFFFFF')]);
    expect(within(tile).getByText('열기')).toHaveStyle({ color: '#FFFFFF' });
  });

  it("draws the pill's compass in rose on its soft ground", async () => {
    await openAsFreshman();

    const pill = button(PILL);
    expect(strokes(pill)).toEqual([asNative(ROSE)]);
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
