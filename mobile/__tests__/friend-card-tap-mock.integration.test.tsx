/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen, within } from '@testing-library/react-native';
import { pass } from './support/app';
import { factLines } from './support/building';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, press } from './support/markers';
import { startFresh } from './support/mocks';

// A Friend's card over the mocks (P02 ticket 22's Friend half): the mock answers 김민준's face with the main server's real
// card of him (`friend-taps.json`), whose fact lines fill a card that has none before it comes.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// Partitions: the card before the main server's card came, and after.
describe("김민준's card over the mocks", () => {
  it("has no fact lines until the card comes, then the card's facts", async () => {
    const user = await openMain();

    await press(user, FRIEND);
    const card = within(screen.getByTestId('map-card'));
    expect(card.getByRole('header', { name: '김민준' })).toBeVisible();
    expect(card.queryAllByTestId('card-fact')).toHaveLength(0);
    await pass(3000);

    expect(factLines()).toEqual(['공강 · 15:00까지', '62동', '나에게서 걸어서 17분']);
    expect(card.getByText('친구 ID KM4J8QZA')).toBeVisible();
  });
});
