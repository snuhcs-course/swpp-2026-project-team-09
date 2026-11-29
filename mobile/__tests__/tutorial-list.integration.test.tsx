/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { holdBackButton } from './support/back';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT, button, findButton, FULL_SCREEN } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND } from './support/markers';
import { answered, startFresh } from './support/mocks';
import { HIDE_PILL, LIST, openAsFreshman, PILL, pressAndWait, rowName, TO_LIST } from './support/tutorial';
import { apiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';
import type { TutorialState } from '@/api/tutorial-types';

// The 새내기 가이드's pill and its list on the main screen, against the mocks (P06 ticket 76): information only, with
// nothing to complete. A 26학번 User is offered it, so the tutorial is `available` at the first read.

const LIFE = [
  '학생증(S-CARD) 발급받기',
  '천원의 식사 이용하기',
  '분실물센터 위치 알아두기',
  '노트북 대여 서비스 알아두기',
];
// What said how far the User is, and what ended the tutorial.
const COMPLETION = /완료|진행|다음|그만|마쳤|\d+ ?\/ ?\d+/u;

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

// Each quest is reached through the pill, the list and its tab: longer than a press on a row.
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

function list(): ReturnType<typeof within> {
  return within(screen.getByLabelText(LIST));
}

function serve(state: TutorialState): void {
  jest
    .spyOn(apiClient, 'getTutorial')
    .mockResolvedValue({ state, categories: [...TUTORIAL_CATEGORIES], quests: [...TUTORIAL_CONTENT] });
}

describe('the list', () => {
  it('opens from the pill on the first category, with its title, ✕, tabs and cards alone', async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, PILL);

    expect(list().getByRole('header', { name: '새내기 가이드' })).toBeVisible();
    // At the top: ✕, the categories, and the grip that folds the card (P06 ticket 94).
    const top = within(screen.getByTestId('guide-top-card')).getAllByRole('button');
    expect(top.map((each) => String(each.props.accessibilityLabel))).toEqual([
      '닫기',
      '생활',
      '공부·학사',
      '이동',
      '건강',
      '문화·여가',
      '새내기 가이드 접기',
    ]);
    // In the frame's card: the category's quests, which scroll with the card.
    const rows = within(screen.getByTestId('tutorial-list-rows')).getAllByRole('button');
    expect(rows.map((each) => String(each.props.accessibilityLabel))).toEqual([...LIFE]);
    expect(list().getByRole('button', { name: '생활' })).toBeSelected();
    expect(list().queryAllByText(COMPLETION)).toEqual([]);
  });

  it("shows a tab's own quests", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await user.press(list().getByRole('button', { name: '공부·학사' }));

    expect(list().getByRole('button', { name: rowName('kwanjeong') })).toBeVisible();
    expect(list().queryByRole('button', { name: rowName('s-card') })).toBeNull();
  });

  it("stands at the top, in the place of the answer's time bar, 16 from the sides", async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, PILL);

    // No status bar in the tests: 52 from the stage's top.
    expect(screen.getByTestId('guide-top-card')).toHaveStyle({ top: 52, left: 16, right: 16 });
  });
});

// The list takes the map in the answer frame's two cards (P06 ticket 94): what floats over the map gives way, and
// comes back as it closes.
describe('the list over the map', () => {
  it("hides the map's lists and the AI input while it is open, and brings them back as it closes", async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, PILL);
    expect(screen.queryByTestId('quest-list')).toBeNull();
    expect(screen.queryByLabelText(AI_INPUT)).toBeNull();

    await user.press(list().getByRole('button', { name: '닫기' }));
    expect(screen.getByTestId('quest-list')).toBeOnTheScreen();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });

  it("closes with Android's back", async () => {
    const back = holdBackButton();
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    expect(await back()).toBe(true);

    expect(screen.queryByLabelText(LIST)).toBeNull();
  });
});

describe("a quest's row", () => {
  it('opens its guide, sends nothing, and the quest is on no Quest list', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await pressAndWait(user, rowName('lost-and-found'));

    expect(screen.queryByLabelText(LIST)).toBeNull();
    expect(button(TO_LIST)).toBeVisible();
    expect(screen.getByText('분실물센터 위치 알아두기')).toBeVisible();
    expect((await answered(apiClient.getTutorial())).state).toBe('available');

    await user.press(button('닫기'));
    expect(screen.getByTestId('quest-count')).toHaveTextContent('3');
  });

  it('leaves the whole-screen Quest list without the guide', async () => {
    const user = await openAsFreshman();

    await user.press(button(FULL_SCREEN));
    await pass(500);

    expect(screen.getByText('전체 3')).toBeVisible();
    expect(screen.queryByText(rowName('s-card'))).toBeNull();
  });
});

describe('the pill, shown or not', () => {
  it.each<[TutorialState, boolean]>([
    ['available', true],
    ['active', true],
    ['off', false],
    ['stopped', false],
    ['finished', false],
  ])('%s: %p', async (state, shown) => {
    serve(state);

    await openMain();

    expect(findButton(PILL) !== null).toBe(shown);
  });

  // Since the chat sheet went (P02-04), pressing the bar raises the keyboard, and the examples stand above it.
  it('gives way to an open card and to the keyboard of the AI input', async () => {
    const user = await openAsFreshman();
    expect(button(PILL)).toBeVisible();

    await user.press(screen.getByRole('button', { name: FRIEND }));
    expect(findButton(PILL)).toBeNull();
    await user.press(button('닫기'));
    expect(button(PILL)).toBeVisible();

    await user.press(screen.getByLabelText(AI_INPUT));
    await showKeyboard(KEYBOARD);
    expect(findButton(PILL)).toBeNull();
    await hideKeyboard();
    expect(button(PILL)).toBeVisible();
  });

  // A04 ticket 12 (asked by the user on 2026-11-29): the pill goes with the AI input while it is lowered.
  it('goes with the AI input as it is lowered, and comes back with it', async () => {
    const user = await openAsFreshman();

    await user.press(screen.getByRole('tab', { name: '지도' }));
    expect(findButton(PILL)).toBeNull();

    await user.press(screen.getByRole('tab', { name: '지도' }));
    expect(button(PILL)).toBeVisible();
  });
});

describe("the pill's ✕", () => {
  it('hides the pill on the account, without opening the list', async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, HIDE_PILL);

    expect(findButton(PILL)).toBeNull();
    expect(screen.queryByLabelText(LIST)).toBeNull();
    expect((await answered(apiClient.getTutorial())).state).toBe('stopped');
  });

  it('says so when the request fails, and the pill stays', async () => {
    jest.spyOn(apiClient, 'stopTutorial').mockRejectedValue(new ApiError(503, 'DOWN'));
    const user = await openAsFreshman();

    await pressAndWait(user, HIDE_PILL);

    expect(screen.getByText('지금은 바꿀 수 없어요. 잠시 후 다시 시도해 주세요')).toBeVisible();
    expect(button(PILL)).toBeVisible();
    expect(button(HIDE_PILL)).toBeEnabled();
  });
});
