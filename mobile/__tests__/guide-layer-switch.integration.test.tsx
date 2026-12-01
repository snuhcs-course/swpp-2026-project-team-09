/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { pass, screen } from './support/app';
import { button, findButton, LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { answered, startFresh } from './support/mocks';
import { HIDE_PILL, LIST, openAsFreshman, PILL, pressAndWait, type User } from './support/tutorial';
import { apiClient } from '@/api/client';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';

// The 새내기 가이드 as a layer (the user's decision of 2026-12-01, P06 ticket 164): the 편의기능 stack's 가이드 tile turns
// it on and off as 식당, 셔틀버스 and 공부공간 are; the chip stands on the map while it is on; the chip's ✕ and the
// tile's OFF are one switch, and the tile's ON brings the chip back. Against the mocks.

const TILE_ON = '가이드 끄기';
const TILE_OFF = '가이드 켜기';
const AWAY = '편의기능에서 다시 켤 수 있어요';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The tile is a toggle, as the other layers' are.
function tile(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('togglebutton', { name });
}

async function openStack(user: User): Promise<void> {
  await pressAndWait(user, LAYERS);
}

describe('the 가이드 tile', () => {
  it('is ON for a freshman, with the chip on the map, and turns both off and on again', async () => {
    const user = await openAsFreshman();
    expect(button(PILL)).toBeVisible();
    await openStack(user);
    expect(tile(TILE_ON).props.accessibilityState).toMatchObject({ checked: true });

    await user.press(tile(TILE_ON));
    await pass(500);

    expect(tile(TILE_OFF).props.accessibilityState).toMatchObject({ checked: false });
    expect(findButton(PILL)).toBeNull();
    expect(screen.queryByLabelText(LIST)).toBeNull();
    expect((await answered(apiClient.getTutorial())).state).toBe('stopped');

    await user.press(tile(TILE_OFF));
    await pass(500);

    // Busy and disabled are set false once the change ends, not left out: Android kept them (the emulator, PR 951).
    expect(tile(TILE_ON).props.accessibilityState).toEqual({ checked: true, busy: false, disabled: false });
    expect((await answered(apiClient.getTutorial())).state).toBe('available');
    await pressAndWait(user, LAYERS);
    expect(button(PILL)).toBeVisible();
  });

  it('is OFF for a User not offered the guide, and its ON puts the chip on the map', async () => {
    const user = await openMain();
    expect(findButton(PILL)).toBeNull();
    await openStack(user);

    await user.press(tile(TILE_OFF));
    await pass(500);
    await pressAndWait(user, LAYERS);

    expect(button(PILL)).toBeVisible();
  });
});

describe("the chip's ✕", () => {
  it("is the tile's OFF: the chip goes, the line says where to turn it on, and the tile says OFF", async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, HIDE_PILL);

    expect(findButton(PILL)).toBeNull();
    expect(screen.getByText(AWAY)).toBeVisible();
    await pass(5000);
    await openStack(user);
    expect(tile(TILE_OFF).props.accessibilityState).toMatchObject({ checked: false });
  });
});

describe('the chip', () => {
  it('opens the list', async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, PILL);

    expect(screen.getByLabelText(LIST)).toBeOnTheScreen();
  });
});

// A tutorial the main server says is `finished` stays so whatever `enable` and `stop` do (PR 951's review): the tile
// turns its layer on and off on the phone, so that the guide can be opened again from the map.
describe('the 가이드 tile, the tutorial finished', () => {
  it('is OFF, turns the chip on, and off again', async () => {
    const finished = {
      state: 'finished' as const,
      categories: [...TUTORIAL_CATEGORIES],
      quests: [...TUTORIAL_CONTENT],
    };
    jest.spyOn(apiClient, 'getTutorial').mockResolvedValue(finished);
    jest.spyOn(apiClient, 'enableTutorial').mockResolvedValue(finished);
    jest.spyOn(apiClient, 'stopTutorial').mockResolvedValue(finished);
    const user = await openMain();
    expect(findButton(PILL)).toBeNull();
    await openStack(user);

    await user.press(tile(TILE_OFF));
    await pass(500);

    expect(tile(TILE_ON).props.accessibilityState).toMatchObject({ checked: true });
    await pressAndWait(user, LAYERS);
    expect(button(PILL)).toBeVisible();

    await pressAndWait(user, HIDE_PILL);

    expect(findButton(PILL)).toBeNull();
    await pass(5000);
    await openStack(user);
    expect(tile(TILE_OFF).props.accessibilityState).toMatchObject({ checked: false });
  });
});
