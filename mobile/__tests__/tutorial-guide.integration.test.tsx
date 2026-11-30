/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { pass, screen } from './support/app';
import { AI_INPUT, button, findButton } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { mapThings } from './support/answer-map';
import { DINNER, FRIEND } from './support/markers';
import { startFresh } from './support/mocks';
import { LIST, openGuide, pressAndWait, rowName, TO_LIST } from './support/tutorial';
import { apiClient } from '@/api/client';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';

// A 새내기 가이드 quest's guide on the map, against the mocks (the canvas's MainTutorialCard1–6, MainTutorialMeal and
// MainTut* boards, P15 ticket 53; information only since P06 ticket 76): the bar, the bubble's words, the steps, the kinds
// of the 학생증, the spots of 상담, the pins, and what gives way while a guide is open.

// A guide's pin: its look's name starts so.
const STEP_PIN = /^tutorialStep/u;
const COMPLETION = /완료|^다음$|^이전$|✓/u;

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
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
  jest.mocked(openBrowserAsync).mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function tab(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('tab', { name });
}

// The guide's pins: each one's shape and words, as its look's name holds them.
function pins(): unknown[] {
  return screen.queryAllByTestId(STEP_PIN).map((pin) => {
    const look: unknown = JSON.parse(String(pin.props.testID).slice('tutorialStep:'.length));
    return Array.isArray(look) ? [look[0], look[2]] : look;
  });
}

describe('the 학생증 guide', () => {
  it('asks for the kind first, with both places and no panel under it', async () => {
    await openGuide('s-card');

    expect(button('일반 학생증')).toBeVisible();
    expect(button('금융 학생증 (체크카드)')).toBeVisible();
    // MySNU is on the way of 일반, and a site row of the page (the audit of 2026-11-30).
    expect(screen.getAllByText('MySNU').length).toBeGreaterThan(0);
    expect(screen.getAllByText('학생지원센터').length).toBeGreaterThan(0);
    expect(screen.queryByLabelText('단계')).toBeNull();
    expect(screen.queryByText('종류를 골라 주세요')).toBeNull();
    expect(screen.queryAllByTestId(STEP_PIN)).toHaveLength(2);
    // The words are in the frame's card, which scrolls them on a low screen or with a large font (P06 ticket 94).
    expect(within(screen.getByTestId('guide-card')).getByTestId('guide-body')).toBeVisible();
  });

  it("walks 일반's steps with the tabs alone, and has nothing to complete", async () => {
    const user = await openGuide('s-card');

    await user.press(button('일반 학생증'));

    // The head row says the quest's title, with no category word (P06 ticket 94).
    expect(within(screen.getByTestId('guide-card')).getByText('학생증(S-CARD) 발급받기')).toBeVisible();
    expect(screen.getByText('온라인 신청')).toBeVisible();
    expect(screen.getByText('S-CARD 분실신고')).toBeVisible();
    expect(screen.getByText('여기서 신청')).toBeVisible();
    await user.press(button('MySNU (외부 사이트)'));
    expect(openBrowserAsync).toHaveBeenCalledWith('https://my.snu.ac.kr');

    await user.press(tab('수령'));
    expect(screen.getByText('방문 수령')).toBeVisible();
    expect(screen.getByText('67동 · 두레문예관 2층')).toBeVisible();
    expect(screen.getByText('신청 다음 날부터')).toBeVisible();
    expect(button('길찾기')).toBeVisible();

    await user.press(tab('모바일'));
    expect(screen.getByText('모바일 학생증')).toBeVisible();
    expect(screen.getByText('선택')).toBeVisible();
    expect(screen.queryAllByText(COMPLETION)).toEqual([]);
    expect(screen.queryAllByRole('button', { name: COMPLETION })).toEqual([]);
    // A passed step's tab keeps its number, as the others do.
    expect(within(tab('신청')).getByText('1')).toBeVisible();
  });
});

describe("the 학생증 guide's choice", () => {
  it('chooses again from the kind chip', async () => {
    const user = await openGuide('s-card');
    await user.press(button('금융 학생증 (체크카드)'));
    expect(screen.getByText('은행에서 발급')).toBeVisible();

    await user.press(button('금융 · 종류 다시 고르기'));

    expect(button('일반 학생증')).toBeVisible();
  });
});

describe('a guide of places side by side', () => {
  it("shows 상담's tabs numbered as its marks, and a spot's facts once pressed", async () => {
    const user = await openGuide('counseling-center');

    expect(['마음', '인권', '단과대', '생활 지원'].map((name) => tab(name))).toHaveLength(4);
    // Numbered as the marks on the map (the audit of 2026-11-30).
    expect(within(tab('마음')).getByText('1')).toBeVisible();
    expect(screen.getByText('SNU Call 02-880-8080 · 24시간')).toBeVisible();

    await user.press(tab('단과대'));
    await user.press(button('경청'));

    expect(screen.getByText('58동 210호')).toBeVisible();
    expect(screen.getByText('무료')).toBeVisible();
    expect(button('길찾기')).toBeVisible();
  });

  it("shows the 천원의 식사 board's words", async () => {
    const user = await openGuide('thousand-won-meals');

    expect(screen.getByText(/천원의 식사는 재학생이 부담 없이/u)).toBeVisible();
    expect(screen.getByText('아침 · 점심 · 저녁')).toBeVisible();
    await user.press(tab('윗공대'));
    expect(screen.getByText('아침만')).toBeVisible();
  });
});

describe("a guide's pins", () => {
  it("hold the step's number and no sign, though a main server from before still serves 🍚", async () => {
    const quests = structuredClone([...TUTORIAL_CONTENT]);
    for (const step of quests.find(({ key }) => key === 'thousand-won-meals')?.guide?.steps ?? []) {
      Object.assign(step, { pinText: '🍚' });
    }
    jest
      .spyOn(apiClient, 'getTutorial')
      .mockResolvedValue({ state: 'available', categories: [...TUTORIAL_CATEGORIES], quests });

    await openGuide('thousand-won-meals');

    // The step shown is the chosen number, the meal answer's pick with its label (P06 ticket 121).
    expect(pins()).toEqual([['step', '2']]);
    expect(String(screen.getByRole('button', { name: '학생회관' }).props.testID)).not.toContain('🍚');
  });

  it('draw a passed step as they draw one to come', async () => {
    const user = await openGuide('night-shuttle');
    const before = pins();
    await user.press(screen.getAllByRole('tab').at(-1) ?? button('닫기'));

    // Step 1 shown is the chosen number, not a step's round (P06 ticket 121).
    expect(before).not.toContainEqual(['step', '1']);
    expect(pins()).toContainEqual(['step', '1']);
  });
});

describe('a guide on the map', () => {
  // The everyday marks go by the rule of a question open, which keeps Friends' faces (P06 tickets 112 and 119).
  it('takes the whole map: the lists, the input and the everyday marks give way, Friends stay', async () => {
    await openGuide('lost-and-found');

    expect(screen.queryByLabelText(AI_INPUT)).toBeNull();
    expect(screen.queryByTestId('quest-list')).toBeNull();
    expect(mapThings()).not.toContain(DINNER);
    expect(findButton(FRIEND)).not.toBeNull();
    // Its one step is shown: the chosen number (P06 ticket 121).
    expect(screen.queryAllByTestId(/^answer:/u)).toHaveLength(1);
  });

  it('of one step has no panel at the bottom', async () => {
    await openGuide('lost-and-found');

    expect(screen.queryByLabelText('단계')).toBeNull();
    expect(screen.queryAllByText(COMPLETION)).toEqual([]);
  });

  it("goes back to the list on the quest's category with ‹, and closes to the map with ✕", async () => {
    const user = await openGuide('admin-shuttle');

    await user.press(button(TO_LIST));
    expect(within(screen.getByLabelText(LIST)).getByRole('button', { name: '이동' })).toBeSelected();

    await pressAndWait(user, rowName('admin-shuttle'));
    await user.press(button('닫기'));
    expect(findButton(TO_LIST)).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });

  it('closes and asks the AI with AI로 예약', async () => {
    const user = await openGuide('kwanjeong');

    await user.press(button('AI로 예약'));
    await pass(1000);

    expect(findButton(TO_LIST)).toBeNull();
    expect(
      within(screen.getByTestId('answer-caption')).getByText('관정도서관 7층 열람실에 한 자리 예약해줘'),
    ).toBeVisible();
  });
});
