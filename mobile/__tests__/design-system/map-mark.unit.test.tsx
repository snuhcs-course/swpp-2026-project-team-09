/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { MapMark, MarkBadges, markHalo, markSide } from '@/design-system';
import { color, font, kindTone, mapMark } from '@/design-system/tokens';

// P06-128: the map-marks design of 2026-11-30, one mark for every kind.
describe('the tokens of the map mark', () => {
  // P06-163, the owner on his phone: a chosen mark of 40 was too large. Chosen is the standard 32, told by its fill,
  // its halo and its label.
  it('has three sizes, chosen the standard one, the glyphs and Bold numbers inside them, one ring, one halo, one dim', () => {
    expect(mapMark.size).toEqual({ dot: 14, small: 24, normal: 32, chosen: 32 });
    expect(mapMark.glyph).toEqual({ dot: 0, small: 12, normal: 16, chosen: 16 });
    expect(mapMark.number).toEqual({ dot: 0, small: 11, normal: 13, chosen: 13 });
    expect(mapMark.ring).toBe(2);
    expect(mapMark.candidateRim).toBe(1.5);
    expect(mapMark.halo).toEqual({ width: 6, alpha: 0.26 });
    expect(mapMark.dimmed).toBe(0.45);
  });

  it('sizes the badges: a dot of 12, a glyph badge of 16, a count 18 high', () => {
    expect(mapMark.badge.dot.side).toBe(12);
    expect(mapMark.badge.glyph.side).toBe(16);
    expect(mapMark.badge.count.height).toBe(18);
    expect(mapMark.chip).toEqual({ height: 24, text: 12 });
  });

  it('draws a chosen mark at the standard 32, a far one grown to it, and keeps a chosen dot a dot', () => {
    expect(markSide('small', 'chosen')).toBe(32);
    expect(markSide('normal', 'chosen')).toBe(32);
    expect(markSide('normal')).toBe(32);
    expect(markSide('dot', 'chosen')).toBe(14);
  });

  it("draws the halo 6 wide in the kind's ink at 26%", () => {
    expect(markHalo(kindTone.meal.ink)).toBe('0 0 0 6px rgba(196, 69, 44, 0.26)');
  });
});

describe('the map mark', () => {
  it('draws a resting round of 32 in its ink with a white ring of 2 and a white glyph of 16', async () => {
    await render(<MapMark glyph="meal" ink={kindTone.meal.ink} size="normal" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: color.surface,
      backgroundColor: kindTone.meal.ink,
      boxShadow: mapMark.shadow,
    });
  });

  it('draws a chosen mark at 32 with the halo outside its white ring, in its own ink', async () => {
    await render(<MapMark glyph="bookOpen" ink={kindTone.study.ink} size="normal" state="chosen" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({
      width: 32,
      height: 32,
      borderWidth: 2,
      borderColor: color.surface,
      boxShadow: `${markHalo(kindTone.study.ink)}, ${mapMark.chosenShadow}`,
    });
  });

  it('draws a pressed dot at 14 with the halo', async () => {
    await render(<MapMark ink={color.snuBlue} size="dot" state="chosen" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({
      width: 14,
      height: 14,
      boxShadow: `${markHalo(color.snuBlue)}, ${mapMark.chosenShadow}`,
    });
  });

  it('dims a mark to 45%', async () => {
    await render(<MapMark glyph="users" ink={color.snuBlue} size="normal" state="dimmed" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({ opacity: 0.45 });
  });
});

describe('the numbers of the map mark', () => {
  it('draws a candidate pale at 24: the soft ground, a rim of 1.5 and a Bold number of 11 in the ink', async () => {
    const { ink, soft } = kindTone.party;
    await render(<MapMark ink={ink} number={2} size="small" soft={soft} state="candidate" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({
      width: 24,
      height: 24,
      borderWidth: 1.5,
      borderColor: ink,
      backgroundColor: soft,
    });
    expect(screen.getByText('2')).toHaveStyle({ fontFamily: font.bold, fontSize: 11, color: ink });
  });

  it('writes a chosen number Bold 13 in white', async () => {
    await render(<MapMark ink={kindTone.meal.ink} number={1} size="small" state="chosen" />);

    expect(screen.getByText('1')).toHaveStyle({ fontFamily: font.bold, fontSize: 13, color: color.onPrimary });
  });
});

describe('the shapes of the map mark', () => {
  it('draws a 행사 white inside a ring of its ink', async () => {
    await render(<MapMark glyph="calendar" ink={color.snuBlue} outline size="normal" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({ backgroundColor: color.surface, borderColor: color.snuBlue });
  });

  it('draws the shuttle a rounded square, rounded by 28% of its side', async () => {
    await render(<MapMark glyph="bus" ink={kindTone.shuttle.ink} shape="square" size="normal" testID="m" />);

    expect(screen.getByTestId('m:mark')).toHaveStyle({ width: 32, borderRadius: 32 * 0.28 });
  });

  it("draws a face round in its presence's rim, dashed where guessed, with the letters", async () => {
    await render(
      <MapMark
        face={{ name: '김태현', dashed: true }}
        ink={color.friend}
        shape="face"
        size="normal"
        soft={color.friendSoft}
        testID="m"
      />,
    );

    expect(screen.getByTestId('m:mark')).toHaveStyle({
      width: 32,
      borderColor: color.friend,
      borderStyle: 'dashed',
      backgroundColor: color.friendSoft,
    });
    expect(screen.getByText('태현')).toBeVisible();
  });
});

describe('the badges of a mark', () => {
  it('puts the red dot of 12 at the upper right', async () => {
    await render(<MarkBadges dot testID="m" />);

    expect(screen.getByTestId('m:dot')).toHaveStyle({
      position: 'absolute',
      top: -3,
      right: -3,
      width: 12,
      height: 12,
      backgroundColor: color.danger,
      borderColor: color.surface,
    });
  });

  it('puts the count, a dark pill 18 high with a white number, at the lower right, the dot staying upper right', async () => {
    await render(<MarkBadges count={3} dot testID="m" />);

    expect(screen.getByTestId('m:count')).toHaveStyle({
      position: 'absolute',
      bottom: -7,
      right: -11,
      height: 18,
      backgroundColor: color.ink,
    });
    expect(screen.getByText('3')).toHaveStyle({ color: color.onPrimary, fontFamily: font.bold, fontSize: 11 });
    expect(screen.getByTestId('m:dot')).toHaveStyle({ top: -3, right: -3 });
  });

  it.each([
    ['add', '+', color.snuBlue],
    ['accepted', '✓', color.friend],
    ['waiting', '?', color.inkMuted],
  ] as const)('draws the %s badge, 16 at the upper right', async (glyph, words, ground) => {
    await render(<MarkBadges glyph={glyph} testID="m" />);

    expect(screen.getByTestId('m:badge')).toHaveStyle({
      top: -5,
      right: -5,
      width: 16,
      height: 16,
      backgroundColor: ground,
    });
    expect(screen.getByText(words)).toBeVisible();
  });
});
