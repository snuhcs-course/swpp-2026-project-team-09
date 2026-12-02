/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-19  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { apiClient } from '@/api/client';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import {
  ACTIVE_PARTY,
  AI_INPUT,
  button,
  DINNER_ROW,
  findButton,
  FOLD_FRIENDS,
  FRIEND_PILL,
  FRIEND_ROW,
  FULL_SCREEN,
  layCard,
  LAYERS,
  PARTY_ROW,
  SEND,
} from './support/lists';
import { hideKeyboard, KEYBOARD, LIFT, quietDismiss, showKeyboard } from './support/keyboard';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, press } from './support/markers';
import { startFresh } from './support/mocks';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const CREDIT = '지도 데이터 출처 보기';

type User = Awaited<ReturnType<typeof openMain>>;

// Sends the words from the map's bar, which the mocks answer.
async function ask(user: User, words: string): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), words);
  await press(user, SEND);
  await pass(300);
}

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the controls above the navigation of the main screen', () => {
  it('shows "활성 파티" with the members who share, the User not while the Master Switch is off, and no "오늘의 발자국"', async () => {
    await openMain();

    expect(findButton(/^오늘의 발자국/u)).toBeNull();
    expect(button(ACTIVE_PARTY)).toHaveTextContent('활성 파티 · 3명 공유 중');
    expect(button(LAYERS)).toBeVisible();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', '무엇이든 물어보세요');
  });

  it('has no "활성 파티" for a User in no Party', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    await openMain();

    expect(findButton(/^활성 파티/u)).toBeNull();
    expect(button(LAYERS)).toBeVisible();
  });
});

// A04 ticket 12 (asked by the user on 2026-11-29): the bar's middle lowers "활성 파티" and the lines at the left with
// the AI input, out of sight; the 편의기능 button stays. The interests line, for a User of the first run, is in
// main-first-run-answers.
describe('the controls with the AI lowered', () => {
  it('go with the AI input and come back with it, but for the 편의기능 button', async () => {
    const user = await openMain();
    expect(button(ACTIVE_PARTY)).toBeVisible();

    await user.press(screen.getByRole('tab', { name: '지도' }));

    expect(findButton(/^활성 파티/u)).toBeNull();
    expect(screen.queryByLabelText(AI_INPUT)).toBeNull();
    expect(button(LAYERS)).toBeVisible();

    await user.press(screen.getByRole('tab', { name: '지도' }));

    expect(button(ACTIVE_PARTY)).toBeVisible();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });
});

describe('the count of "활성 파티"', () => {
  it('takes in the User who shares in the Party, as the room does', async () => {
    const turned = apiClient.setMasterSwitch(true);
    await pass(300);
    await turned;
    await openMain();

    expect(button(ACTIVE_PARTY)).toHaveTextContent('활성 파티 · 4명 공유 중');
  });
});

describe('a control of the main screen whose feature belongs to another task', () => {
  it("opens the Quest's room: 활성 파티", async () => {
    const user = await openMain();

    await press(user, ACTIVE_PARTY);
    await pass(500);

    expect(shownAddress()).toBe('/room/q-ai');
    expect(screen.getByRole('header', { name: '퀘스트' })).toBeVisible();
  });
});

// The owner, 2026-12-03 (P06-206): a row of the Quest list opens the Quest's card on the map, as a Class's does; the
// card's 일정 보기 opens the scene and 퀘스트 보기 the room, activated or not.
describe('a row of the Quest list', () => {
  it.each([
    ["a Party's row", PARTY_ROW, 'AI 커리어 설명회 같이 가요'],
    ["a Shared Quest's row", DINNER_ROW, '저녁 약속'],
  ] as const)("opens the Quest's card on the map: %s", async (_control, name, title) => {
    const user = await openMain();

    await press(user, name);
    await pass(500);

    const card = within(screen.getByTestId('map-card'));
    expect(card.getByRole('header', { name: title })).toBeVisible();
    expect(screen.getByTestId('button-row-other')).toHaveTextContent('일정 보기');
    expect(screen.getByTestId('button-row-main')).toHaveTextContent('퀘스트 보기');
    expect(card.queryByRole('button', { name: '완료' })).toBeNull();
    expect(screen.queryByTestId('quest-scene-scene')).toBeNull();
  });
});

describe("the main screen's AI input", () => {
  it('is a field with the placeholder, whose send button is disabled', async () => {
    await openMain();

    expect(screen.getByPlaceholderText('무엇이든 물어보세요')).toBe(screen.getByLabelText(AI_INPUT));
    expect(button(SEND)).toBeDisabled();
  });

  it('shows the answer frame, which the mocks answer where the app asks no main server', async () => {
    const user = await openMain();

    await ask(user, '식사 메뉴 추천');

    expect(screen.getByTestId('answer-caption')).toHaveTextContent('식사 메뉴 추천');
    expect(screen.getByTestId('answer-card-content')).toHaveTextContent(/^오늘 메뉴예요\./u);
  });
});

describe("the main screen's AI input over the keyboard", () => {
  it('rises by the keyboard less the navigation under it, and comes back when it hides', async () => {
    await openMain();
    // The bar is 12 above the navigation.
    expect(screen.getByTestId('ai-input')).toHaveStyle({ bottom: 12 });

    await showKeyboard(KEYBOARD);
    expect(screen.getByTestId('ai-input')).toHaveStyle({ bottom: 12 + LIFT });

    await hideKeyboard();
    expect(screen.getByTestId('ai-input')).toHaveStyle({ bottom: 12 });
  });
});

describe('what puts the keyboard down on the main screen', () => {
  it("puts the keyboard down when Android's back button closes the answer frame", async () => {
    const back = holdBackButton();
    const user = await openMain();
    await ask(user, '식사 메뉴 추천');
    const dismiss = quietDismiss();

    await back();

    expect(screen.queryByTestId('answer-caption')).toBeNull();
    expect(dismiss).toHaveBeenCalledTimes(1);
  });
});

describe('the main screen while a card is open', () => {
  it('hides "활성 파티" and the 편의기능 button, and keeps the lists, the AI input and the navigation', async () => {
    const user = await openMain();

    await press(user, FRIEND);

    expect(findButton(ACTIVE_PARTY)).toBeNull();
    expect(findButton(LAYERS)).toBeNull();
    expect(button(FRIEND_PILL)).toBeVisible();
    expect(button(FOLD_FRIENDS)).toBeVisible();
    expect(button(FRIEND_ROW)).toBeVisible();
    expect(button(FULL_SCREEN)).toBeVisible();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
    expect(screen.getByRole('tab', { name: '행사' })).toBeVisible();

    await press(user, '닫기');
    expect(button(ACTIVE_PARTY)).toBeVisible();
    expect(button(LAYERS)).toBeVisible();
  });
});

describe("the map's credit on the main screen", () => {
  it('sits above the row of buttons for a User in a Party, in line with the controls at the left', async () => {
    await openMain();

    // The row ends 126 above the navigation; the credit stands 4.5 over that, in line with Kakao's logo. The map lies
    // under the navigation, 80 high, and counts from the screen's bottom.
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 130.5 });
  });

  it('sits above a card while one is open', async () => {
    const user = await openMain();
    await press(user, FRIEND);
    await layCard(180);

    // The card's bottom is 72 above the navigation and it is 180 high.
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 256.5 });
  });

  it('leaves the card and the AI input clear of each other', async () => {
    const user = await openMain();
    await press(user, FRIEND);

    // The card's bottom is 72 above the navigation. The input's is 12 and it is 50 high: its top is 10 under the card.
    expect(screen.getByTestId('map-card')).toHaveStyle({ bottom: 72 });
    expect(screen.getByLabelText(AI_INPUT)).toHaveStyle({ minHeight: 40 });
    expect(screen.getByTestId('ai-input')).toHaveStyle({ bottom: 12 });
  });
});

// Partitions: an AI input of one line and of more; the keyboard up.
describe("the map's credit on the main screen for a User in no Party", () => {
  it('sits 4.5 above the AI input for a User in no Party, whose row is not drawn', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    await openMain();

    // The input's top is 62 above the navigation.
    expect(findButton(/^활성 파티/u)).toBeNull();
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 66.5 });
  });

  it('stays 4.5 above a taller AI input, and comes back down at one line', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    await openMain();

    await fireEvent(screen.getByTestId('ai-input'), 'layout', { nativeEvent: { layout: { height: 90 } } });
    // The input's top is 12 and 90 above the navigation.
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 106.5 });

    await fireEvent(screen.getByTestId('ai-input'), 'layout', { nativeEvent: { layout: { height: 50 } } });
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 66.5 });
  });

  it('stays where it is while the keyboard lifts the AI input', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    await openMain();

    await showKeyboard(KEYBOARD);

    expect(screen.getByTestId('ai-input')).toHaveStyle({ bottom: 12 + LIFT });
    expect(button(CREDIT)).toHaveStyle({ left: 16, bottom: 80 + 66.5 });
  });
});
