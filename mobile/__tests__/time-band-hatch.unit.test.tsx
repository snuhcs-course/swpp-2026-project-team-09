/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The part of the span over the User's own item, drawn at the band's full height as a diagonal hatch with the item's
// grey bar running on under it, and the handles over it (the user's 가안, 2026-11-30: "최종 권하는 모양이 빗금이라는거지?
// 진행해도 좋을듯"). Partitions: an overlap at the start, at the end, on both sides, a ten-minute sliver, a fixed-time card
// with no handles, and the phone's largest font. Expected values: the cases of the proposal's mock, a dinner on a
// 17:00–19:30 range with the User's 파티 until 18:00 and 수업 from 18:40.

import { render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet, type ViewStyle } from 'react-native';
import type { TimeBand as TimeBandData } from '@/api/assistant-types';
import { overlapHatch } from '@/design-system';
import { TimeBand } from '@/screens/main/answer/time-band';

const at = (clock: string): string => `2026-11-30T${clock}:00+09:00`;
const noop = (): void => undefined;
const ME = 'me';

type Busy = TimeBandData['lanes'][number]['busy'];

function bandOf(startAt: string, endAt: string, busy: Busy): TimeBandData {
  return {
    range: { startAt: at('17:00'), endAt: at('19:30') },
    now: at('16:00'),
    lanes: [{ userId: ME, name: '나', busy }],
    startAt: at(startAt),
    endAt: at(endAt),
    text: `${startAt}–${endAt} · 식사 60분`,
  };
}

const PARTY = { startAt: at('17:00'), endAt: at('18:00'), label: '파티' };
const CLASS = { startAt: at('18:40'), endAt: at('19:30'), label: '수업' };

async function show(band: TimeBandData, handles = true): Promise<void> {
  await render(
    <TimeBand
      band={band}
      disabled={false}
      fixed={{ from: null, until: null }}
      focus={null}
      handles={handles}
      onDrop={noop}
    />,
  );
}

// A host element's style, flattened, as frame-card-high reads it.
function flatOf(given: unknown): ViewStyle {
  const style: unknown = given;
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

const hatches = (): ReturnType<typeof screen.getAllByTestId> => screen.queryAllByTestId('time-band-hatch');

function placeOf(index: number): {
  left?: unknown;
  width?: unknown;
  top?: unknown;
  bottom?: unknown;
  minWidth?: unknown;
} {
  const hatch = hatches()[index];
  return hatch === undefined ? {} : flatOf(hatch.props.style);
}

// Where the first hatch stands on the track, as shares of it: its left and its width.
function sharesOf(index: number): { left: number; width: number } {
  const { left, width } = placeOf(index);
  return { left: Number(String(left).replace('%', '')) / 100, width: Number(String(width).replace('%', '')) / 100 };
}

describe('The hatch over the User’s own item', () => {
  it('runs over the start at the band’s full height, in the one hatch colour, with the grey bar under it', async () => {
    await show(bandOf('17:46', '18:46', [PARTY]));

    expect(hatches()).toHaveLength(1);
    // 17:46–18:00 on a 17:00–19:30 track, from the band's top to its bottom.
    expect(sharesOf(0).left).toBeCloseTo(46 / 150, 5);
    expect(sharesOf(0).width).toBeCloseTo(14 / 150, 5);
    expect(placeOf(0)).toMatchObject({ top: 0, bottom: 0 });
    expect(screen.getByTestId('time-band-hatch-stripes')).toBeOnTheScreen();
    expect(screen.getByTestId('time-band-hatch-through')).toBeOnTheScreen();
    expect(screen.queryByTestId('time-band-clash')).toBeNull();
    expect(screen.queryByText(/겹쳐요|겹침|늦어요/u)).toBeNull();
  });

  it('runs over the end', async () => {
    await show(bandOf('18:20', '19:20', [CLASS]));

    expect(sharesOf(0).left).toBeCloseTo(100 / 150, 5);
    expect(sharesOf(0).width).toBeCloseTo(40 / 150, 5);
  });

  it('runs over both sides at once', async () => {
    await show(bandOf('17:50', '18:50', [PARTY, CLASS]));

    expect(hatches()).toHaveLength(2);
  });

  it('keeps a ten-minute sliver at least 8 points wide', async () => {
    await show(bandOf('17:50', '18:50', [PARTY]));

    expect(placeOf(0)).toMatchObject({ minWidth: 8 });
  });
});

describe('The hatch and the handles', () => {
  it('is drawn under the handles, which stay on top', async () => {
    await show(bandOf('17:46', '18:46', [PARTY]));

    // Later in the tree is drawn on top.
    const tree = JSON.stringify(screen.toJSON());
    expect(tree.indexOf('"time-band-red"')).toBeGreaterThan(-1);
    expect(tree.indexOf('"time-band-red"')).toBeLessThan(tree.indexOf('"time-band-handle-from"'));
    expect(tree.indexOf('"time-band-red"')).toBeLessThan(tree.indexOf('"time-band-handle-until"'));
  });

  it('is drawn on a fixed-time card with no handles too', async () => {
    await show(bandOf('17:46', '18:46', [PARTY]), false);

    expect(hatches()).toHaveLength(1);
    expect(screen.queryByTestId('time-band-handle-from')).toBeNull();
  });
});

describe('The hatch’s colour', () => {
  it('is the one hatch token', () => {
    expect(overlapHatch).toMatch(/^#[0-9A-F]{6}$/u);
  });
});

describe('The hatch at the phone’s largest font', () => {
  const window = Dimensions.get('window');

  afterEach(() => {
    Dimensions.set({ window });
  });

  it('keeps the lane’s height, the hatch filling it', async () => {
    Dimensions.set({ window: { ...window, fontScale: 3 } });
    await show(bandOf('17:46', '18:46', [PARTY]));

    const lane = screen.getByTestId(`time-band-red-${ME}`);
    expect(flatOf(lane.props.style)).toMatchObject({ height: 20 });
    expect(placeOf(0)).toMatchObject({ top: 0, bottom: 0 });
  });
});
