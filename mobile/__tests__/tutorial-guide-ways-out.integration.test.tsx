/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { holdBackButton } from './support/back';
import { AI_INPUT, button, findButton } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { LIST, openGuide, openRow, pressAndWait, TO_LIST } from './support/tutorial';

// Every way out of a 새내기 가이드 quest's guide leaves nothing of it on the everyday map, and the guide draws no
// straight line as the User's way (the persona test of 2026-11-30, P06 ticket 91).

const WALKING_ROUTE = 'line:walking-route';
// The guide's own lines: the way through its steps.
const GUIDE_LINE = /^line:tutorial-guide:/u;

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

function guideLines(): unknown[] {
  return screen.queryAllByTestId(GUIDE_LINE).map((line): unknown => line.props.testID);
}

describe("Android's back button in a guide", () => {
  it("goes back to the list on the quest's category, and then closes the list", async () => {
    const back = holdBackButton();
    await openGuide('admin-shuttle');

    expect(await back()).toBe(true);
    expect(findButton(TO_LIST)).toBeNull();
    expect(within(screen.getByLabelText(LIST)).getByRole('button', { name: '이동' })).toBeSelected();

    expect(await back()).toBe(true);
    expect(screen.queryByLabelText(LIST)).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
  });
});

describe("a guide's 길찾기", () => {
  it('draws the walking route, which ✕ takes off the everyday map', async () => {
    const user = await openGuide('lost-and-found');

    await pressAndWait(user, '길찾기');
    await pass(1000);
    expect(screen.getByTestId(WALKING_ROUTE)).toBeOnTheScreen();

    await user.press(button('닫기'));
    await pass(500);
    expect(screen.queryByTestId(WALKING_ROUTE)).toBeNull();
  });

  it('is taken off the map by the back button too, and by ‹ to the list', async () => {
    const back = holdBackButton();
    const user = await openGuide('lost-and-found');
    await pressAndWait(user, '길찾기');
    await pass(1000);

    expect(await back()).toBe(true);
    await pass(500);
    expect(screen.queryByTestId(WALKING_ROUTE)).toBeNull();

    await openRow(user, 'lost-and-found');
    await pressAndWait(user, '길찾기');
    await pass(1000);
    await user.press(button(TO_LIST));
    await pass(500);
    expect(screen.queryByTestId(WALKING_ROUTE)).toBeNull();
  });
});

describe("a guide's lines", () => {
  it('draw no straight line from the User to the place: the pin alone', async () => {
    await openGuide('lost-and-found');

    expect(guideLines()).toEqual([]);
  });
});
