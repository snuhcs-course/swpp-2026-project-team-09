/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { findButton } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { HIDE_PILL, openAsFreshman, PILL, pressAndWait } from './support/tutorial';

// The pill's ✕ puts the 새내기 가이드 away and says, in one translucent line with no button, where it can be seen
// again (the user's choice of 2026-11-30, P06 ticket 94). That line is the app's one notice, over everything on the
// map, not a line of the map's own that what stands at the left can cover (P06 ticket 175).

// The 편의기능 stack's 가이드 tile turns it on again (P06 tickets 124 and 164).
const AWAY = '편의기능에서 다시 켤 수 있어요';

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

describe("the pill's ✕", () => {
  it("says where the guide is seen again in the app's notice, with no button, which leaves by itself", async () => {
    const user = await openAsFreshman();

    await pressAndWait(user, HIDE_PILL);

    expect(findButton(PILL)).toBeNull();
    const line = within(screen.getByTestId('toast-layer')).getByText(AWAY);
    expect(line).toBeVisible();
    expect(findButton(AWAY)).toBeNull();

    await pass(5000);
    expect(screen.queryByText(AWAY)).toBeNull();
  });
});
