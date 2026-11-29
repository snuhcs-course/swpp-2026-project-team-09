/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { groupPillBox, MapDot, MapGroupDot, MapGroupPin, MapPin } from '@/design-system';
import { color, halo, kindTone, markTail, shadow } from '@/design-system/tokens';

// The drawn round or capsule inside the view a screen reader reads.
function drawn(label: string): ReturnType<typeof screen.getByLabelText> {
  const [round] = screen.getByLabelText(label).children;
  if (round === undefined || typeof round === 'string') {
    throw new Error(`${label} draws no round`);
  }
  return round;
}

// P06-61, P06-71: a 파티, a 퀘스트 and a 행사 stand out from the map's own icons.
describe('the markers of a 파티, a 퀘스트 and a 행사', () => {
  it('draws a 파티 as a navy round of 28 inside a white ring of 2, on the map dot shadow', async () => {
    await render(<MapPin kind="party" />);

    expect(drawn('파티')).toHaveStyle({
      backgroundColor: color.snuBlue,
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      minWidth: 32,
      boxShadow: shadow.dot,
    });
  });

  it('draws a 행사 as a white round inside a navy ring, of the same size', async () => {
    await render(<MapPin kind="official" />);

    expect(drawn('공식 행사')).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.snuBlue,
      borderWidth: 2,
      height: 32,
      minWidth: 32,
    });
  });

  it.each([
    ['party', '파티'],
    ['quest', '퀘스트'],
    ['official', '공식 행사'],
  ] as const)('draws a %s smaller from far away, 20 inside the ring', async (kind, name) => {
    await render(<MapDot kind={kind} />);

    expect(drawn(name)).toHaveStyle({ height: 24, minWidth: 24 });
  });

  it("writes a 파티's name in white beside its icon", async () => {
    await render(<MapPin count={3} kind="party" label="보드게임" />);

    expect(screen.getByText('보드게임')).toHaveStyle({ color: color.onPrimary });
    expect(screen.getByText('3')).toBeVisible();
  });
});

// P06-71: a 퀘스트 held alone is a 파티's round, told apart by its flag.
describe('the marker of a 퀘스트 held alone', () => {
  it('draws a 퀘스트 as a 파티 is, a navy round inside a white ring, not see-through', async () => {
    await render(<MapPin kind="quest" />);

    expect(drawn('퀘스트')).toHaveStyle({
      backgroundColor: color.snuBlue,
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      minWidth: 32,
      boxShadow: shadow.dot,
    });
    expect(drawn('퀘스트')).not.toHaveStyle({ opacity: 0.7 });
  });

  it("draws a 퀘스트's flag in white", async () => {
    await render(<MapPin kind="quest" />);

    // The round's one child, its icon, is a white line drawing.
    expect(drawn('퀘스트').children[0]).toHaveProp('stroke', color.onPrimary);
  });
});

// P06-96: a pill split into the kinds' own colours, on a white tail, with no name.
describe('the marker of several kinds at one place', () => {
  it("draws a part in each kind's own colour, in the order given, inside a white ring of 2 on the dot shadow", async () => {
    await render(<MapGroupPin kinds={['party', 'dining', 'library']} />);

    expect(drawn('파티 · 식당 · 공부공간')).toHaveStyle({
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      boxShadow: shadow.dot,
    });
    const parts = screen.getAllByTestId('group-pill-part');
    expect(parts).toHaveLength(3);
    expect(parts[0]).toHaveStyle({ backgroundColor: kindTone.party.ink, width: 28 });
    expect(parts[1]).toHaveStyle({ backgroundColor: kindTone.meal.ink, width: 28 });
    expect(parts[2]).toHaveStyle({ backgroundColor: kindTone.study.ink, width: 28 });
  });

  it('draws a white tail under the pill', async () => {
    await render(<MapGroupPin kinds={['dining', 'library']} />);

    expect(screen.getByTestId('group-pill-tail')).toHaveStyle({ borderTopColor: markTail.fill });
  });

  it('draws the pill 20 high inside the ring from far away', async () => {
    await render(<MapGroupDot kinds={['party', 'official']} />);

    expect(drawn('파티 · 공식 행사')).toHaveStyle({ height: 24 });
  });

  it("grows a selected pill by the selected pin's 1.18, with its ring", async () => {
    await render(<MapGroupPin kinds={['dining', 'library']} selected />);

    expect(drawn('식당 · 공부공간')).toHaveStyle({
      height: 33 + 4,
      boxShadow: `0 0 0 4px ${halo.selected}, ${shadow.dot}`,
    });
  });
});

describe('the marker of four kinds or more at one place, and its name', () => {
  it('draws three coloured parts and a white "+N" for four kinds or more', async () => {
    await render(<MapGroupPin kinds={['official', 'party', 'quest', 'dining', 'library']} />);

    expect(screen.getAllByTestId('group-pill-part')).toHaveLength(3);
    expect(screen.getByText('+2')).toBeVisible();
    expect(groupPillBox(5).width).toBe(4 * 28 + 3 + 4);
  });

  // PR 851's review: the halo stood two points too high, lifted by the tail's height where its tip reaches 2 less.
  it("tells how far the tail's tip reaches below the pill, which the column draws two points short of its height", () => {
    expect(groupPillBox(2)).toEqual({ width: 2 * 28 + 1 + 4, height: 32, tail: 6 - 2 });
    expect(groupPillBox(2, { selected: true }).tail).toBe(7 - 2);
  });

  it('writes no name at any level', async () => {
    await render(<MapGroupPin kinds={['party', 'official']} />);

    expect(screen.queryByText(/./u)).toBeNull();
  });
});
