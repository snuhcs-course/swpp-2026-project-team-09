/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { Days } from '@/screens/day-sheet';

// The user's phone, 2026-12-02 (P06 ticket 180): 날짜 opened with 12월 12일 chosen showed 2–7, the chosen day off the
// screen. The strip opens scrolled so that the chosen day is in sight, one day before it showing.
// Partitions: today chosen; a day ten days on.

const TODAY = new Date('2026-12-02T09:00:00+09:00');
// A tile of 52 and the gap of 8 after it.
const STEP = 60;

function noop(): void {
  // A press is not looked at.
}

describe("날짜's strip of days", () => {
  it('opens at its start with today chosen', async () => {
    await render(<Days day={0} onDay={noop} today={TODAY} />);

    expect(screen.getByTestId('day-strip')).toHaveProp('contentOffset', { x: 0, y: 0 });
  });

  it('opens scrolled to a day ten days on, the day before it at the left', async () => {
    await render(<Days day={10} onDay={noop} today={TODAY} />);

    expect(screen.getByTestId('day-strip')).toHaveProp('contentOffset', { x: 9 * STEP, y: 0 });
  });
});
