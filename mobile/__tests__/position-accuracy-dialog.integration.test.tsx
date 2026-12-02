/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import * as Location from 'expo-location';
import { pass, screen } from './support/app';
import { givePhone, ME, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';

// Google's Location Accuracy dialog (P06 ticket 196). With that setting off, every watch of the position that may show
// the dialog showed it; "No thanks" sent the app back to the front, which started the watch again, and so the dialog
// came back every few seconds. The app now never lets a watch show it.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("the watch of the phone's position and Google's Location Accuracy dialog", () => {
  it('never lets the watch show the dialog', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();

    for (const [options] of jest.mocked(Location.watchPositionAsync).mock.calls) {
      expect(options).toMatchObject({ mayShowUserSettingsDialog: false });
    }
    expect(jest.mocked(Location.watchPositionAsync)).toHaveBeenCalled();
  });

  it('starts one watch with Location Accuracy off, and shows the User where the phone allows', async () => {
    const phone = givePhone({ permission: 'granted', position: ON_CAMPUS, accuracyOff: true });
    await openMain();
    const started = phone.watches();
    await pass(10_000);

    expect(phone.watches()).toBe(started);
    expect(screen.getByRole('button', { name: ME })).toBeVisible();
  });
});
