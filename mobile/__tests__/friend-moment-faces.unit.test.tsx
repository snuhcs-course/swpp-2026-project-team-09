/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, screen } from '@testing-library/react-native';
import { color, SHEET_HEAD_INSET } from '@/design-system';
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

  // P06-205: the User's face had no ring beside the Friend's, though the sheet shows the two as a pair.
  it('both wear the ring of a Friend', async () => {
    mockAnswer = true;
    await render(<MomentHead masterOn name="한도경" />);

    const ring = { boxShadow: `0 0 0 2px ${color.surface}, 0 0 0 4px ${color.friend}` };
    expect(screen.getByLabelText('한도경')).toHaveStyle(ring);
    expect(screen.getByLabelText('나')).toHaveStyle(ring);
  });
});

// P06-205: the moment's one motion, the ring (the owner's choice A, 2026-12-03).
describe("the moment's motion", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('ends still where the phone asks for less motion: the faces together, the words shown, no ring', async () => {
    jest.useFakeTimers();
    mockAnswer = true;
    await render(<MomentHead masterOn name="한도경" />);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2000);
    });

    expectShifts(0, 0);
    expect(screen.getByTestId('moment-words')).toHaveStyle({ opacity: 1, transform: [{ translateY: 0 }] });
    expect(screen.queryByTestId('moment-ring')).toBeNull();
  });

  // He saw the ring spread past the sheet's top over the map.
  it("spreads its ring inside a box that the sheet's rounded top cuts", async () => {
    mockAnswer = false;
    await render(<MomentHead masterOn name="한도경" />);

    expect(screen.getByTestId('moment-ring')).toBeTruthy();
    expect(screen.getByTestId('moment-ring-clip')).toHaveStyle({
      top: -SHEET_HEAD_INSET.top,
      left: -SHEET_HEAD_INSET.side,
      right: -SHEET_HEAD_INSET.side,
      overflow: 'hidden',
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    });
  });
});
