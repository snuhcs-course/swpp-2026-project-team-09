/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { pass, screen } from './support/app';
import { AI_INPUT, button, layStage } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, openGuide, PILL, pressAndWait, rowName, TO_LIST } from './support/tutorial';
import { space } from '@/design-system';
import { FLING_SPEED } from '@/screens/main/answer/card-levels';
import { OPEN_EDGE } from '@/screens/main/answer/frame-card-parts';
import { ACTION_HEIGHT } from '@/screens/main/tutorial/guide-actions';

// The 새내기 가이드 in one shared bottom sheet (its drag is every frame card's, `answer-card-drag`), nothing over the map's top (the user's choice of 2026-11-30, 가안, P06
// ticket 94): the list's head and category chips, or a quest's ‹, one-line title, ✕ and step tabs, all in the sheet;
// the step's buttons one row of equal cells at its bottom; a pull below low closes it, as an answer's.

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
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

function sheet(): ReturnType<typeof within> {
  return within(screen.getByTestId('guide-card'));
}

async function flingDown(): Promise<void> {
  await act(() => {
    fireGestureHandler(getByGestureTestId('answer-card-drag'), [
      { translationX: 0, translationY: 0, velocityY: 0 },
      { translationX: 0, translationY: 10, velocityY: FLING_SPEED * 2 },
      { translationX: 0, translationY: 20, velocityY: FLING_SPEED * 2 },
    ]);
  });
  await pass(500);
}

describe('the list in the sheet', () => {
  it('has its head, ✕ and category chips in the sheet, and nothing over the map', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    expect(screen.queryByTestId('guide-top-card')).toBeNull();
    expect(sheet().getByRole('header', { name: '새내기 가이드' })).toBeVisible();
    expect(sheet().getByRole('button', { name: '닫기' })).toBeVisible();
    expect(sheet().getByRole('button', { name: '생활' })).toBeSelected();
    expect(sheet().getByRole('button', { name: rowName('s-card') })).toBeVisible();
  });

  it('closes by a pull below low, back to the map with its AI input', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    await layStage(390, 760);

    await flingDown();
    await flingDown();

    expect(screen.queryByTestId('tutorial-guide')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });
});

describe("a quest's guide in the sheet", () => {
  it('has ‹, its title on one line, ✕ and the step tabs in the sheet, and nothing over the map', async () => {
    const user = await openGuide('s-card');
    await user.press(button('일반 학생증'));

    expect(screen.queryByTestId('guide-top-card')).toBeNull();
    expect(sheet().getByRole('button', { name: TO_LIST })).toBeVisible();
    expect(sheet().getByText(rowName('s-card'))).toHaveProp('numberOfLines', 1);
    expect(sheet().getByRole('tab', { name: '신청' })).toBeSelected();
  });

  it('has its buttons as one row of equal cells: the site outlined, 퀘스트에 넣기 filled', async () => {
    const user = await openGuide('s-card');
    await user.press(button('일반 학생증'));

    const row = within(screen.getByTestId('guide-actions'));
    expect(row.getByRole('button', { name: 'MySNU (외부 사이트)' })).toBeVisible();
    expect(row.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
  });

  // 길찾기 stands at the end of the place line, by its shared word (P06 ticket 146).
  it('keeps 퀘스트에 넣기 in that row, and 길찾기 by its shared word at the place line', async () => {
    await openGuide('lost-and-found');

    const row = within(screen.getByTestId('guide-actions'));
    expect(row.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
    expect(within(screen.getByTestId('guide-place')).getByRole('button', { name: '길찾기' })).toBeVisible();
  });

  // 관정's first step is at a place, so its sheet opens low (P06 ticket 120): one pull closes it.
  it('closes by a pull below low, back to the map, not the list', async () => {
    await openGuide('kwanjeong');
    await layStage(390, 760);

    await flingDown();

    expect(screen.queryByTestId('tutorial-guide')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });
});

// The user's phone check of the one sheet (2026-11-30).
describe("a quest's guide after the phone check", () => {
  // The user's phone check of 2026-11-30, item 1: the head's category word goes, and the title has its room.
  it('says no category in its head', async () => {
    await openGuide('s-card');

    expect(sheet().queryByText('생활')).toBeNull();
    expect(sheet().getByText(rowName('s-card'))).toBeVisible();
  });

  // Item 3: the band under the content is the buttons' row and a little room, with the sheet's fade over the content.
  it('keeps only the buttons’ row and a little room under the content', async () => {
    await openGuide('kwanjeong');
    await layStage(390, 760);

    // The buttons' row 8 over the stage's bottom, and the sheet's side margin over it, as over every footer (P06 ticket
    // 116).
    expect(screen.getByTestId('guide-card-fade')).toHaveStyle({ bottom: space[2] + ACTION_HEIGHT + OPEN_EDGE });
  });
});
