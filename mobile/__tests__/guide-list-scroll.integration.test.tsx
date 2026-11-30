/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ScrollView } from 'react-native';
import { pass, screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, PILL, pressAndWait, rowName, TO_LIST } from './support/tutorial';

// The user's phone, 2026-12-01: he scrolled the guide's list, pressed 노트북 대여 서비스 알아두기, and its item opened
// scrolled to the middle: the list's place was carried into the item, which shares the sheet's scroll view. An item and
// each of its steps open at their top, and ‹ puts the list back where it was (P06 ticket 148). The content's scroll
// runs natively, so here the list's place is its top, as `answer-meal-list-back` has it.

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

type Scrolled = jest.SpyInstance<void, Parameters<ScrollView['scrollTo']>, ScrollView>;

// The scrolls the sheet's own content was given.
function sheetScrolls(scrolled: Scrolled): Parameters<ScrollView['scrollTo']>[0][] {
  return scrolled.mock.contexts.flatMap((view, at) =>
    view.props.testID === 'guide-card-content' ? [scrolled.mock.calls[at]?.[0]] : [],
  );
}

describe("an item opened from the guide's list", () => {
  it('opens at its top, as each of its steps does, and ‹ puts the list back in its place', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    const scrolled = jest.spyOn(ScrollView.prototype, 'scrollTo');

    await pressAndWait(user, rowName('laptop-rental'));
    expect(sheetScrolls(scrolled)).toContainEqual({ y: 0, animated: false });
    scrolled.mockClear();

    await user.press(screen.getByRole('tab', { name: '대여' }));
    await pass(500);
    expect(sheetScrolls(scrolled)).toContainEqual({ y: 0, animated: false });
    scrolled.mockClear();

    await user.press(button(TO_LIST));
    await pass(500);
    expect(sheetScrolls(scrolled)).toContainEqual({ y: 0, animated: false });
  });
});
