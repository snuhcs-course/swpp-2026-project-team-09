/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { MomentHead } from '@/screens/friends/friend-sheet';

// The two faces of the friend sheet's moment (P06 ticket 182). The phone answers whether it asks for less motion only
// after the first render; on the emulator the faces were together from the start, so they never moved.

let mockAnswer: boolean | null = null;

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotionSetting: (): boolean | null => mockAnswer,
  useReduceMotion: (): boolean => mockAnswer === true,
  useMotionAllowed: (): boolean => mockAnswer === false,
}));

function expectShifts(left: number, right: number): void {
  const [friend, me] = screen.getAllByTestId('moment-face');
  expect(friend).toHaveStyle({ transform: [{ translateX: left }] });
  expect(me).toHaveStyle({ transform: [{ translateX: right }] });
}

describe("the moment's two faces", () => {
  it('start apart while the phone has not yet said whether it asks for less motion', async () => {
    mockAnswer = null;
    await render(<MomentHead masterOn name="한도경" />);

    expectShifts(-28, 28);
  });

  it('stand together at once where the phone asks for less motion', async () => {
    mockAnswer = true;
    await render(<MomentHead masterOn name="한도경" />);

    expectShifts(0, 0);
  });
});
