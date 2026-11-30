/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, within } from '@testing-library/react-native';

import { color, MapDot, MapPerson, mapMark, markHalo, presence } from '@/design-system';

// P06-143: a person is the map mark's face round, on the everyday map and in an answer alike: no teardrop, no 1.18, no
// double ring, no green dot.
describe('MapPerson', () => {
  it("shows the person's letters and is read by the name", async () => {
    await render(<MapPerson name="김민준" tone="free" />);

    expect(screen.getByText('민준')).toBeVisible();
    expect(screen.getByLabelText('김민준')).toBeVisible();
  });

  it('is a round of 32, 24 while the whole campus is in view, rimmed by 2 in its presence colour', async () => {
    const { rerender } = await render(<MapPerson name="김민준" testID="person" tone="class" />);
    expect(screen.getByTestId('person:face')).toHaveStyle({
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: presence.class,
      backgroundColor: color.blue50,
      borderStyle: 'solid',
    });

    await rerender(<MapPerson name="김민준" small testID="person" tone="class" />);
    expect(screen.getByTestId('person:face')).toHaveStyle({ width: 24, height: 24 });
  });

  it('is 32 with the halo in its rim colour when chosen, not 1.18 times larger with a navy ring', async () => {
    await render(<MapPerson name="김민준" selected testID="person" tone="moving" />);

    expect(screen.getByTestId('person:face')).toHaveStyle({
      width: 32,
      borderColor: presence.moving,
      boxShadow: `${markHalo(presence.moving)}, ${mapMark.chosenShadow}`,
    });
  });
});

describe('MapPerson: dimmed and dashed', () => {
  it.each([
    ['stale', { stale: true }],
    ['faded', { faded: true }],
  ])('is dimmed to 45%% when %s', async (_, dim) => {
    await render(<MapPerson name="김민준" testID="person" tone="free" {...dim} />);

    expect(screen.getByTestId('person:face')).toHaveStyle({ opacity: 0.45 });
  });

  it('dashes its rim where the position is guessed from the timetable', async () => {
    await render(<MapPerson dashed name="김민준" testID="person" tone="friend" />);

    expect(screen.getByTestId('person:face')).toHaveStyle({ borderStyle: 'dashed', borderColor: color.friend });
  });

  it("has the status colours of the frame, and the Party's colour for a member", () => {
    expect(presence).toEqual({
      free: '#0B7A55',
      class: '#001A72',
      moving: '#9A5200',
      on: '#0B7A55',
      off: '#8A90A3',
      member: '#B63A07',
    });
  });
});

describe('MapPerson: the glyph badges', () => {
  it('draws no badge on a face without one', async () => {
    await render(<MapPerson name="김민준" testID="person" tone="free" />);

    expect(screen.queryByTestId('person:badge')).toBeNull();
    expect(screen.queryByTestId('person:exact')).toBeNull();
  });

  it.each([
    ['add', '+', color.snuBlue],
    ['accepted', '✓', color.friend],
    ['waiting', '?', color.inkMuted],
  ] as const)(
    'draws the %s badge, 16 at the upper right, through the shared badge part',
    async (badge, sign, ground) => {
      await render(<MapPerson badge={badge} name="김민준" testID="person" tone="free" />);

      expect(screen.getByTestId('person:badge')).toHaveStyle({
        position: 'absolute',
        top: -5,
        right: -5,
        width: 16,
        height: 16,
        backgroundColor: ground,
      });
      expect(within(screen.getByTestId('person:badge')).getByText(sign)).toHaveStyle({ color: color.onPrimary });
    },
  );
});

describe('MapDot', () => {
  // Its size and halo are the map mark's, which map-tag.unit pins (P06-129).
  it("is a campus service's dot, read as selected when it is selected", async () => {
    const { rerender } = await render(<MapDot kind="shuttle" />);
    expect(screen.getByLabelText('셔틀버스')).not.toBeSelected();

    await rerender(<MapDot kind="shuttle" selected />);
    expect(screen.getByLabelText('셔틀버스')).toBeSelected();
  });

  it("is a 파티's tag from far away, read by its kind and marked selected", async () => {
    const { rerender } = await render(<MapDot kind="party" />);
    expect(screen.getByLabelText('파티')).not.toBeSelected();

    await rerender(<MapDot kind="party" selected />);
    expect(screen.getByLabelText('파티')).toBeSelected();
  });
});
