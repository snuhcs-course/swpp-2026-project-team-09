/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { groupPillBox, MapGroupPin, MapPin, MapStop, markHalo } from '@/design-system';
import { TAG } from '@/design-system/map-tag';
import { seeThrough } from '@/design-system/see-through';
import { color, kindTone, mapMark } from '@/design-system/tokens';

// The drawn round or capsule inside the view a screen reader reads.
function drawn(label: string): ReturnType<typeof screen.getByLabelText> {
  const [round] = screen.getByLabelText(label).children;
  if (round === undefined || typeof round === 'string') {
    throw new Error(`${label} draws no round`);
  }
  return round;
}

// P06-61, P06-71, P06-129: a 파티, a 퀘스트 and a 행사 are the map mark.
describe('the markers of a 파티, a 퀘스트 and a 행사', () => {
  it('draws a 파티 as a navy round of 32 across a white ring of 2', async () => {
    await render(<MapPin kind="party" />);

    expect(drawn('파티')).toHaveStyle({
      backgroundColor: color.snuBlue,
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      width: 32,
      boxShadow: mapMark.shadow,
    });
  });

  it('draws a 행사 as a white round inside a navy ring, of the same size', async () => {
    await render(<MapPin kind="official" />);

    expect(drawn('공식 행사')).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.snuBlue,
      borderWidth: 2,
      height: 32,
      width: 32,
    });
  });

  it.each([
    ['party', '파티'],
    ['quest', '퀘스트'],
    ['official', '공식 행사'],
  ] as const)('draws a %s at 24 from far away', async (kind, name) => {
    await render(<MapPin far kind={kind} />);

    expect(drawn(name)).toHaveStyle({ height: 24, width: 24 });
  });
});

describe('a chosen 파티 and a named one', () => {
  it('draws a chosen 파티 at 32 with the halo in its navy, its white ring kept', async () => {
    await render(<MapPin kind="party" selected />);

    expect(drawn('파티')).toHaveStyle({
      height: 32,
      width: 32,
      borderColor: color.surface,
      boxShadow: `${markHalo(color.snuBlue)}, ${mapMark.chosenShadow}`,
    });
  });

  it("writes a 파티's name in white beside its icon, the count a dark pill at the lower right", async () => {
    await render(<MapPin count={3} kind="party" label="보드게임" />);

    expect(screen.getByText('보드게임')).toHaveStyle({ color: color.onPrimary });
    expect(screen.getByText('3')).toHaveStyle({ color: color.onPrimary });
  });
});

// P06-71: a 퀘스트 held alone is a 파티's round, told apart by its flag.
describe('the marker of a 퀘스트 held alone', () => {
  it('draws a 퀘스트 as a 파티 is, a navy round inside a white ring', async () => {
    await render(<MapPin kind="quest" />);

    expect(drawn('퀘스트')).toHaveStyle({
      backgroundColor: color.snuBlue,
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
    });
  });

  it("draws a 퀘스트's flag in white", async () => {
    await render(<MapPin kind="quest" />);

    expect(drawn('퀘스트').children[0]).toHaveProp('stroke', color.onPrimary);
  });
});

// P06-129: a 식당, a 공부공간 and the shuttle are the same mark, with no tail.
describe('the markers of the campus services', () => {
  it.each([
    ['dining', '식당', kindTone.meal.ink],
    ['library', '공부공간', kindTone.study.ink],
  ] as const)('draws a %s as a round of 32 in its colour, with no tail', async (kind, name, ink) => {
    await render(<MapPin kind={kind} />);

    expect(drawn(name)).toHaveStyle({ width: 32, height: 32, borderRadius: 16, backgroundColor: ink });
    expect(screen.getByLabelText(name).children).toHaveLength(1);
  });

  it('draws a chosen 식당 at 32 with the halo in its coral', async () => {
    await render(<MapPin kind="dining" selected />);

    expect(drawn('식당')).toHaveStyle({
      width: 32,
      boxShadow: `${markHalo(kindTone.meal.ink)}, ${mapMark.chosenShadow}`,
    });
  });

  it('draws the shuttle vehicle as a rounded square of 32 with no stick', async () => {
    await render(<MapPin kind="shuttle" />);
    expect(drawn('셔틀버스')).toHaveStyle({ width: 32, height: 32, borderRadius: 32 * 0.28 });
    expect(screen.getByLabelText('셔틀버스').children).toHaveLength(1);
  });
});

// One size rule for every mark (P06-169): with the whole campus in view every kind's own part is 24, a count, the
// star and the red dot kept; closer it is 32.
describe('every mark from far away', () => {
  it.each([
    ['dining', '식당', {}],
    ['library', '공부공간', {}],
    ['shuttle', '셔틀버스', {}],
    ['official', '공식 행사', { filled: true, icon: 'star' as const }],
    ['party', '파티', { dot: true }],
  ] as const)('draws a %s at 24 far and 32 near', async (kind, name, more) => {
    const { rerender } = await render(<MapPin far kind={kind} {...more} />);
    expect(drawn(name)).toHaveStyle({ width: 24, height: 24 });

    await rerender(<MapPin kind={kind} {...more} />);
    expect(drawn(name)).toHaveStyle({ width: 32, height: 32 });
  });

  it('keeps the count from far away', async () => {
    await render(<MapPin count={3} far kind="dining" />);

    expect(screen.getByText('3')).toBeOnTheScreen();
  });

  it("draws 내 일정's tag at 24 far and 32 near", async () => {
    const { rerender } = await render(<MapPin far kind="private" />);
    expect(drawn('내 일정')).toHaveStyle({ height: 24, width: 24 });

    await rerender(<MapPin kind="private" />);
    expect(drawn('내 일정')).toHaveStyle({ height: 32, width: 32 });
  });
});

// The owner on #912's phone picture (2026-12-01): a stop on the route stays the rounded square it was, in the shuttle's
// purple inside a white rim, not a round, at 14, the set's smallest (it was 13), one named value to try.
describe('a shuttle stop', () => {
  it('is a rounded square of 14, purple inside a white rim of 2', async () => {
    await render(<MapStop />);

    expect(mapMark.stop.side).toBe(14);
    expect(drawn('셔틀버스')).toHaveStyle({
      width: 14,
      height: 14,
      borderRadius: 3,
      borderWidth: 2,
      borderColor: color.surface,
      backgroundColor: kindTone.shuttle.ink,
    });
  });

  it('keeps its square when chosen, with the halo in its purple', async () => {
    await render(<MapStop selected />);

    expect(screen.getByLabelText('셔틀버스')).toBeSelected();
    expect(drawn('셔틀버스')).toHaveStyle({
      width: 14,
      borderRadius: 3,
      boxShadow: `${markHalo(kindTone.shuttle.ink)}, ${mapMark.chosenShadow}`,
    });
  });
});

// P06-96, P06-129: a pill split into the kinds' own parts, with no name and no tail.
describe('the marker of several kinds at one place', () => {
  it("draws a part in each kind's own colour, 32 high across a white ring of 2", async () => {
    await render(<MapGroupPin kinds={['party', 'dining', 'library']} />);

    expect(drawn('파티 · 식당 · 공부공간')).toHaveStyle({
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      boxShadow: mapMark.shadow,
    });
    const parts = screen.getAllByTestId('group-pill-part');
    expect(parts).toHaveLength(3);
    expect(parts[0]).toHaveStyle({ backgroundColor: kindTone.party.ink, width: 28 });
    expect(parts[1]).toHaveStyle({ backgroundColor: kindTone.meal.ink, width: 28 });
    expect(parts[2]).toHaveStyle({ backgroundColor: kindTone.study.ink, width: 28 });
  });

  it("draws the 행사's part white inside a navy ring, as its own mark, not filled navy", async () => {
    await render(<MapGroupPin kinds={['official', 'party']} />);

    expect(screen.getAllByTestId('group-pill-part')[0]).toHaveStyle({
      backgroundColor: color.surface,
      borderColor: color.snuBlue,
      borderWidth: 2,
    });
  });

  it('draws no tail', async () => {
    await render(<MapGroupPin kinds={['dining', 'library']} />);

    expect(screen.queryByTestId('group-pill-tail')).toBeNull();
  });
});

describe('the pill from far away, chosen, and with its dot', () => {
  it('draws the pill 24 high from far away', async () => {
    await render(<MapGroupPin far kinds={['party', 'official']} />);

    expect(drawn('파티 · 공식 행사')).toHaveStyle({ height: 24 });
  });

  it("draws a chosen pill 32 high, its size unchanged, with the halo in its first kind's colour, not 1.18 times larger", async () => {
    await render(<MapGroupPin kinds={['dining', 'library']} selected />);

    expect(drawn('식당 · 공부공간')).toHaveStyle({
      height: 32,
      boxShadow: `${markHalo(kindTone.meal.ink)}, ${mapMark.chosenShadow}`,
    });
  });

  // P06-207: a chosen pill of a class and 내 일정 took the navy halo, a colour neither kind has.
  it("draws a chosen pill of a class first with the class's grey halo, not navy", async () => {
    await render(<MapGroupPin kinds={['class', 'private']} selected />);

    expect(drawn('강의 · 내 일정')).toHaveStyle({
      boxShadow: `${markHalo(kindTone.class.ink)}, ${mapMark.chosenShadow}`,
    });
  });

  it('puts the red dot at the upper right of the pill', async () => {
    await render(<MapGroupPin dot kinds={['party', 'official']} />);

    expect(screen.getByTestId('group-pill').children.length).toBeGreaterThan(1);
  });
});

describe('the marker of four kinds or more at one place, and its box', () => {
  it('draws three coloured parts and a white "+N" for four kinds or more', async () => {
    await render(<MapGroupPin kinds={['official', 'party', 'quest', 'dining', 'library']} />);

    expect(screen.getAllByTestId('group-pill-part')).toHaveLength(3);
    expect(screen.getByText('+2')).toBeVisible();
    expect(groupPillBox(5).width).toBe(4 * 28 + 3 + 4);
  });

  it('tells the box it sits on the centre of, with no tail', () => {
    expect(groupPillBox(2)).toEqual({ width: 2 * 28 + 1 + 4, height: 32 });
    expect(groupPillBox(2, { selected: true })).toEqual({ width: 2 * 28 + 1 + 4, height: 32 });
    expect(groupPillBox(2, { far: true })).toEqual({ width: 2 * 20 + 1 + 4, height: 24 });
  });

  it('writes no name at any level', async () => {
    await render(<MapGroupPin kinds={['party', 'official']} />);

    expect(screen.queryByText(/./u)).toBeNull();
  });
});

// P06-207: the owner's phone (2026-12-03) showed a chosen class with a navy border and a navy halo. A chosen light tag
// keeps its kind's own look: its icon and round as when not chosen, its border and its halo in its own colour.
describe('a chosen light tag', () => {
  it.each([
    ['class', kindTone.class.ink],
    ['private', color.private],
  ] as const)("draws a chosen %s's border and halo in its own colour, not navy", async (kind, ink) => {
    await render(<MapPin kind={kind} label="한국정치의" selected />);

    expect(drawn('한국정치의')).toHaveStyle({
      borderWidth: 1.5,
      borderColor: ink,
      boxShadow: `${markHalo(ink)}, 0 2px 8px rgba(14, 19, 48, 0.12)`,
    });
    expect(screen.getByLabelText('한국정치의')).toBeSelected();
  });

  it.each([false, true])("keeps a class's grey icon on its pale grey round, chosen %s", async (selected) => {
    await render(<MapPin kind="class" selected={selected} />);

    const round = screen.getByTestId('light-tag-round');
    expect(round).toHaveStyle({ backgroundColor: seeThrough(kindTone.class.ink, TAG.tint) });
    expect(round.children[0]).toHaveProp('stroke', kindTone.class.ink);
  });

  it('keeps a class not chosen as it was: a border of 1 in its grey at the rim share, no halo', async () => {
    await render(<MapPin kind="class" />);

    expect(drawn('강의')).toHaveStyle({
      borderWidth: 1,
      borderColor: seeThrough(kindTone.class.ink, TAG.rim),
      boxShadow: '0 2px 8px rgba(14, 19, 48, 0.12)',
    });
  });
});
