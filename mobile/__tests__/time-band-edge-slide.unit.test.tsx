/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import type { TimeBand as TimeBandData } from '@/api/assistant-types';
import { TimeBand } from '@/screens/main/answer/time-band';
import { holdGesture } from './support/hold-gesture';

// The end handle held past the track's right edge (P01 ticket 58; PR 943's review: every frame put the handle back on
// the Plan's own time, as the widened band was a new band to the handle's own state). A lunch 12:30–13:30 over the
// range 11:30–14:30, reaching to 23:30, on a track 240 wide, held a second far past the edge.

const at = (clock: string): string => `2026-12-01T${clock}:00+09:00`;
const LUNCH: TimeBandData = {
  range: { startAt: at('11:30'), endAt: at('14:30') },
  reach: { startAt: at('11:30'), endAt: at('23:30') },
  now: at('11:00'),
  lanes: [{ userId: 'me', name: '나', busy: [] }],
  startAt: at('12:30'),
  endAt: at('13:30'),
  text: '12:30–13:30 · 식사 60분',
};
const TRACK = 240;
const noop = (): void => undefined;

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

async function show(): Promise<void> {
  await render(
    <TimeBand band={LUNCH} disabled={false} fixed={{ from: null, until: null }} focus={null} onDrop={noop} />,
  );
  await fireEvent(screen.getByTestId('time-band-track'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: TRACK, height: 60 } },
  });
}

describe('The end handle held past the right edge', () => {
  it('follows the widening range, its time past the range’s end', async () => {
    await show();
    // 13:30 is 160 points in; 140 on is 60 past the edge.
    await holdGesture('time-band-until', 160, 140);

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    // The end said where the handle is, past 15:30.
    expect(screen.getByTestId('time-band-words')).toHaveTextContent(/–(15:[3-5]\d|1[6-9]:\d\d|2\d:\d\d)/u);
  });
});
