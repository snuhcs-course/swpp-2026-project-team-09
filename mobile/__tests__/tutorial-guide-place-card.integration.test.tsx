/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openGuide } from './support/tutorial';

// A guide's place card: its name once, and its facts as cells of one width with the app's own words (the persona test
// of 2026-11-30, P06 ticket 86).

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

function bubble(): ReturnType<typeof within> {
  return within(screen.getByTestId('guide-bubble-scroll'));
}

describe("a guide's place card", () => {
  it("says the place's name once when the step is named after it", async () => {
    await openGuide('lost-and-found');

    expect(bubble().getAllByText('분실물센터')).toHaveLength(1);
    expect(bubble().getByText('101동 1층 · 국민은행 옆')).toBeVisible();
  });

  it('keeps the name when it differs from the step', async () => {
    await openGuide('kwanjeong');

    expect(bubble().getByText('좌석 예약')).toBeVisible();
    expect(bubble().getByText('관정도서관')).toBeVisible();
  });

  it('draws its facts as cells of one width, and says AI for the Assistant', async () => {
    await openGuide('kwanjeong');

    const cells = bubble().getAllByTestId('guide-fact');
    expect(cells.map((cell) => String(within(cell).getByText(/./u).props.children))).toEqual([
      '키오스크',
      '관정 앱',
      'AI',
    ]);
    for (const cell of cells) {
      expect(cell).toHaveStyle({ flexGrow: 1, flexBasis: 0 });
    }
    expect(bubble().queryByText('SNU Now 어시스턴트')).toBeNull();
  });
});
