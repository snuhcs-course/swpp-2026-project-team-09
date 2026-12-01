/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent } from '@testing-library/react-native';
import { screen } from './support/app';
import { KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, MEMBER, press } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';

// P06 ticket 137: the input taking the focus mentions the person of the open card only when "@" would offer them. On
// the mock data, 김민준 is a Friend and 오현우, a member of the User's 파티, is not: the main server drops a mention of
// anyone but the asker's Friends (`main-server/src/assistant/mentions.ts`), so his card puts nothing in.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  withoutInterestMarks();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function focusInput(): Promise<void> {
  await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
  await showKeyboard(KEYBOARD);
}

describe('The input taking the focus with a person’s card open, on the mock data', () => {
  it('mentions a Friend', async () => {
    const user = await openMain();
    await press(user, FRIEND);

    await focusInput();

    expect(screen.getByLabelText(AI_INPUT)).toHaveTextContent('@김민준 ');
  });

  it('closes a 파티 member’s card who is no Friend and puts nothing in', async () => {
    const user = await openMain();
    await press(user, MEMBER);
    expect(screen.getByTestId('map-card')).toBeVisible();

    await focusInput();

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('value', '');
  });
});
