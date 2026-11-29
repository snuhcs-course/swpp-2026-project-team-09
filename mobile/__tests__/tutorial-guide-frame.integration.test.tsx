/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { screen } from './support/app';
import { AI_INPUT, button, findButton } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { LIST, openAsFreshman, openGuide, PILL, pressAndWait, rowName } from './support/tutorial';

// The 새내기 가이드 in the answer frame's two cards (the user's choice of 2026-11-30, P06 ticket 87): at the top, where
// it is (the list's title and categories, or a quest's title and steps), folding to one line by its grip; at the
// bottom, the frame's own card with what there is to read (the list's quests, or the step's place, facts and buttons);
// the map between them.

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

const TOP = 'guide-top-card';
const CARD = 'guide-card';

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function top(): ReturnType<typeof within> {
  return within(screen.getByTestId(TOP));
}

function card(): ReturnType<typeof within> {
  return within(screen.getByTestId(CARD));
}

describe('the list in the frame', () => {
  it("has its title and categories at the top and the category's quests in the frame's card", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    expect(top().getByRole('header', { name: '새내기 가이드' })).toBeVisible();
    expect(top().getByRole('button', { name: '생활' })).toBeSelected();
    expect(card().getByRole('button', { name: rowName('s-card') })).toBeVisible();
    expect(top().queryByRole('button', { name: rowName('s-card') })).toBeNull();
    // The frame's card takes the bottom: the AI input gives way.
    expect(screen.queryByLabelText(AI_INPUT)).toBeNull();
  });

  it('folds its top card to one line by the grip, and opens it again', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await user.press(button('새내기 가이드 접기'));
    expect(top().getByText('새내기 가이드 · 생활')).toBeVisible();
    expect(top().queryByRole('button', { name: '공부·학사' })).toBeNull();

    await user.press(button('새내기 가이드 펼치기'));
    expect(top().getByRole('button', { name: '공부·학사' })).toBeVisible();
  });

  it("changes the card's quests with a category", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    await user.press(top().getByRole('button', { name: '공부·학사' }));

    expect(card().getByRole('button', { name: rowName('kwanjeong') })).toBeVisible();
    expect(card().queryByRole('button', { name: rowName('s-card') })).toBeNull();
    expect(screen.getByLabelText(LIST)).toBeOnTheScreen();
  });
});

describe('a quest in the frame', () => {
  it("has its title and steps at the top and the step's place, facts and buttons in the frame's card", async () => {
    await openGuide('kwanjeong');

    expect(top().getByText(rowName('kwanjeong'))).toBeVisible();
    expect(top().getByLabelText('단계')).toBeVisible();
    expect(within(top().getByLabelText('단계')).getByRole('tab', { name: '예약' })).toBeSelected();
    expect(card().getByText('관정도서관')).toBeVisible();
    expect(card().getByRole('button', { name: '길찾기' })).toBeVisible();
    expect(top().queryByRole('button', { name: '길찾기' })).toBeNull();
  });

  it('folds its top card to its title by the grip', async () => {
    const user = await openGuide('kwanjeong');

    await user.press(button(`${rowName('kwanjeong')} 접기`));

    expect(top().getByText(rowName('kwanjeong'))).toBeVisible();
    expect(top().queryByLabelText('단계')).toBeNull();
    expect(findButton('길찾기')).not.toBeNull();
  });

  it('moves the card to the step chosen at the top', async () => {
    const user = await openGuide('kwanjeong');

    await user.press(within(top().getByLabelText('단계')).getByRole('tab', { name: '반납' }));

    expect(within(top().getByLabelText('단계')).getByRole('tab', { name: '반납' })).toBeSelected();
    expect(card().queryByText('관정도서관')).toBeNull();
  });
});
