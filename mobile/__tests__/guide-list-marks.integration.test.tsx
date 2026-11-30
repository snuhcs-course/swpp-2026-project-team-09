/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { screen } from './support/app';
import { mapThings } from './support/answer-map';
import { button } from './support/lists';
import { givePhone, ME, ON_CAMPUS, placeOf } from './support/main';
import { DINNER } from './support/markers';
import { startFresh } from './support/mocks';
import { LIST, openAsFreshman, PILL, pressAndWait, TO_LIST } from './support/tutorial';

// The 새내기 가이드's list on the map (the approved design's scene 1, P06 ticket 119): the everyday marks go by the rule
// that hides them while a question is open, the shown category's items stand as marks with their rows' icons, marks
// that would overlap merge into the group pill, a chip changes the marks and fits them, and a press on a mark chooses it
// (its two-line label, its row highlighted) before a second press opens it.

const S_CARD = '학생증(S-CARD) 발급받기 (지도)';
const MEALS = '천원의 식사 이용하기 (지도)';
const LOST = '분실물센터 위치 알아두기 (지도)';
const LAPTOP = '노트북 대여 서비스 알아두기 (지도)';
const S_CARD_AND_LOST = '학생증(S-CARD) 발급받기 · 분실물센터 위치 알아두기 (지도)';
const KWANJEONG = /관정.*\(지도\)$/u;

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

function rows(): ReturnType<typeof within> {
  return within(screen.getByTestId('tutorial-list-rows'));
}

function marks(): string[] {
  return mapThings().filter((name) => name.endsWith('(지도)'));
}

describe("the list's marks", () => {
  it("hide the everyday marks and stand 생활's items, 학생증 and 분실물센터 in one pill", async () => {
    const user = await openAsFreshman();
    expect(mapThings()).toContain(DINNER);

    await pressAndWait(user, PILL);

    expect(mapThings()).not.toContain(DINNER);
    expect(mapThings()).toContain(ME);
    expect(marks()).toEqual([LAPTOP, MEALS, S_CARD_AND_LOST].toSorted());
    expect(String(screen.getByLabelText(S_CARD_AND_LOST).props.testID)).toMatch(/^iconGroup:/u);

    await user.press(within(screen.getByLabelText(LIST)).getByRole('button', { name: '닫기' }));

    expect(marks()).toEqual([]);
    expect(mapThings()).toContain(DINNER);
  });

  it("change with the chip, and the camera fits the new category's marks over the sheet", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await pressAndWait(user, '공부·학사');

    expect(marks()).not.toContain(MEALS);
    const shown = marks().filter((name) => KWANJEONG.test(name));
    expect(shown).toHaveLength(1);
    // In the map's width, and over the sheet at its middle height.
    const { left, top } = placeOf(shown[0] ?? '');
    const { width, height } = Dimensions.get('window');
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(width);
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(height / 2);
  });

  it('parts a pill as it is pressed, the camera coming close', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await pressAndWait(user, S_CARD_AND_LOST);

    expect(marks()).toEqual(expect.arrayContaining([S_CARD, LOST]));
  });
});

describe('a mark pressed', () => {
  it('takes the two-line label and highlights its row; a second press opens the item', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    expect(rows().getByRole('button', { name: '천원의 식사 이용하기' })).not.toBeSelected();

    await pressAndWait(user, MEALS);

    const look = String(screen.getByLabelText(MEALS).props.testID);
    expect(look).toContain('천원의 식사 이용하기 ›');
    expect(look).toContain('학생회관 · 제1공학관');
    expect(rows().getByRole('button', { name: '천원의 식사 이용하기' })).toBeSelected();
    expect(screen.getByLabelText(LIST)).toBeOnTheScreen();

    await pressAndWait(user, MEALS);

    expect(screen.queryByLabelText(LIST)).toBeNull();
    expect(button(TO_LIST)).toBeVisible();
  });

  it('is let go by another chip, and a row still opens its item in one press', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    await pressAndWait(user, MEALS);

    await pressAndWait(user, '공부·학사');
    await pressAndWait(user, '생활');

    expect(rows().getByRole('button', { name: '천원의 식사 이용하기' })).not.toBeSelected();
    expect(String(screen.getByLabelText(MEALS).props.testID)).not.toContain('›');

    await pressAndWait(user, '노트북 대여 서비스 알아두기');

    expect(button(TO_LIST)).toBeVisible();
  });
});
