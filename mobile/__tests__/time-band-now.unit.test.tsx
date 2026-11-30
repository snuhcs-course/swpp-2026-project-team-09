/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Now is drawn on the time card's axis only when it lies on it (the user's check, 2026-11-30, picture 227: tomorrow's
// 파티 at 18:00 over 17:00–19:30, and today's now drawn as a blue line at 17:00). Partitions: now on the axis, now before
// it on another day, now after it.

import { render, screen } from '@testing-library/react-native';
import type { TimeBand as TimeBandData } from '@/api/assistant-types';
import { TimeBand } from '@/screens/main/answer/time-band';

const at = (clock: string, day = '2026-12-01'): string => `${day}T${clock}:00+09:00`;
const noop = (): void => undefined;

const band = (now: string): TimeBandData => ({
  range: { startAt: at('17:00'), endAt: at('19:30') },
  now,
  lanes: [{ userId: 'me', name: '나', busy: [] }],
  startAt: at('18:00'),
  endAt: at('19:00'),
  text: '18:00–19:00 · 60분',
});

async function show(now: string): Promise<void> {
  await render(
    <TimeBand
      band={band(now)}
      disabled
      fixed={{ from: null, until: null }}
      focus={null}
      handles={false}
      onDrop={noop}
    />,
  );
}

describe('The now line', () => {
  it('is drawn when now lies on the axis', async () => {
    await show(at('17:30'));

    expect(screen.getByTestId('time-band-now')).toBeOnTheScreen();
  });

  it('is not drawn on tomorrow’s axis, nor after the axis', async () => {
    await show(at('20:40', '2026-11-30'));
    expect(screen.queryByTestId('time-band-now')).toBeNull();
  });

  it('is not drawn after the axis ends', async () => {
    await show(at('20:00'));
    expect(screen.queryByTestId('time-band-now')).toBeNull();
  });
});
