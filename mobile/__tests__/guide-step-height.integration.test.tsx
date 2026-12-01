/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { screen } from './support/app';
import { grip } from './support/card-grip';
import { button, layStage } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, openGuide, PILL, pressAndWait, rowName, TO_LIST } from './support/tutorial';

// The height a guide's step opens at: low, at a place or not (the user's rule of 2026-12-01, P06 ticket 145; ticket 120
// opened a step without a place at the middle); the list at the middle; a height set by hand stays across the steps of
// one item and not into the next; the low sheet shows the place's name and its building line before the step's
// paragraphs.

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

// The sheet's height as its grip says it: 작게 (low), 중간 (middle), 크게 (high).
function height(): unknown {
  const value: unknown = grip().props.accessibilityValue;
  return typeof value === 'object' && value !== null && 'text' in value ? value.text : undefined;
}

function tab(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('tab', { name });
}

describe('a step opens', () => {
  // Was (P06 ticket 120): middle without a place. Now (P06 ticket 145): low, with the sheet's head, the step tabs and
  // the step's first line.
  it('low without a place, and low at one', async () => {
    const user = await openGuide('laptop-rental');
    expect(height()).toBe('작게');
    expect(tab('신청')).toBeVisible();
    expect(within(screen.getByTestId('guide-body')).getByText('온라인 신청')).toBeVisible();

    await user.press(tab('대여'));

    expect(height()).toBe('작게');
    expect(within(screen.getByTestId('guide-body')).getByText(/IT Service Center/u)).toBeVisible();
  });

  it('low for an item of one step at a place', async () => {
    await openGuide('lost-and-found');

    expect(height()).toBe('작게');
  });
});

// The user (2026-12-01): no exception for the guide. Its sheet has the three steps of every sheet, high included,
// however short the item (the guide's own `capHigh` stopped high at the content).
describe("a short item's sheet", () => {
  it('rises to high as every sheet does', async () => {
    await openGuide('lost-and-found');
    await layStage(390, 760);
    await fireEvent(screen.getByTestId('guide-card-parts'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 358, height: 120 } },
    });

    await fireEvent(grip(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent(grip(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

    expect(height()).toBe('크게');
  });
});

describe('the list', () => {
  it('opens at the middle', async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, PILL);

    expect(height()).toBe('중간');
  });
});

describe('a height set by hand', () => {
  it("stays across the item's steps, and not into the next item", async () => {
    const user = await openGuide('laptop-rental');

    await fireEvent(grip(), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(height()).toBe('중간');
    await user.press(tab('대여'));
    expect(height()).toBe('중간');
    await user.press(tab('신청'));
    expect(height()).toBe('중간');

    await user.press(button(TO_LIST));
    await pressAndWait(user, rowName('lost-and-found'));

    expect(height()).toBe('작게');
  });
});

describe('the low sheet', () => {
  it("shows the place's name and its building line before the step's paragraph", async () => {
    await openGuide('admin-shuttle');

    const body = within(screen.getByTestId('guide-body'));
    const words = body.getAllByText(/./u).map((one) => String(one.props.children));
    // One place line since P06 ticket 146, the map cards' own.
    const place = words.indexOf('행정관 셔틀 정류장 · 행정관 잔디광장 아래');
    const paragraph = words.findIndex((one) => one.includes('메가커피'));
    expect(place).toBeGreaterThanOrEqual(0);
    expect(paragraph).toBeGreaterThan(place);
  });
});
