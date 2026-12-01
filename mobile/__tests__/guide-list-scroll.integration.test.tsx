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
import { openAsFreshman, openGuide, openRow, PILL, pressAndWait } from './support/tutorial';

// The user's phone, 2026-12-01: he scrolled the guide's list, pressed 노트북 대여 서비스 알아두기, and its item opened
// scrolled to the middle: the list's place was carried into the item, which shares the sheet's scroll view. An item and
// each of its steps open at their top, and ‹ puts the list back where it was (P06 ticket 164). The content's scroll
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
  it('opens each of its steps at their top', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    const scrolled = jest.spyOn(ScrollView.prototype, 'scrollTo');

    // Since P06 ticket 171 a row opens the item's card, and the scene opens fresh from its 자세히 보기, at its top.
    await openRow(user, 'laptop-rental');
    scrolled.mockClear();

    await user.press(screen.getByRole('tab', { name: '대여' }));
    await pass(500);
    expect(sheetScrolls(scrolled)).toContainEqual({ y: 0, animated: false });
  });
});

// PR 951's review: in 상담's 단과대 step the spots wrap over rows and a picked spot's facts stand under them; a User who
// scrolled down to press one stays where they were. The step is the layer, not its spot.
describe("a spot picked in an item's step", () => {
  it('leaves the sheet where it was', async () => {
    const user = await openGuide('counseling-center');
    await user.press(screen.getByRole('tab', { name: '단과대' }));
    await pass(500);
    const scrolled = jest.spyOn(ScrollView.prototype, 'scrollTo');
    // The step's own scroll to its top comes with the next update.
    await pass(500);
    scrolled.mockClear();

    await user.press(button('경청'));
    await pass(500);

    expect(screen.getByText(/58동 210호/u)).toBeVisible();
    expect(sheetScrolls(scrolled)).toEqual([]);
  });
});
