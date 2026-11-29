/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { MapDot, MapGroupDot, MapGroupPin, MapPin } from '@/design-system';
import { color, shadow } from '@/design-system/tokens';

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

describe('the marker of several kinds at one place', () => {
  it('draws a navy capsule 28 high inside a white ring, whatever kinds are together', async () => {
    await render(<MapGroupPin kinds={['party', 'official', 'quest']} />);

    expect(drawn('파티 · 공식 행사 · 퀘스트')).toHaveStyle({
      backgroundColor: color.snuBlue,
      borderColor: color.surface,
      borderWidth: 2,
      height: 32,
      boxShadow: shadow.dot,
    });
  });

  it('draws the capsule 20 high inside the ring from far away', async () => {
    await render(<MapGroupDot kinds={['party', 'official']} />);

    expect(drawn('파티 · 공식 행사')).toHaveStyle({ height: 24 });
  });

  it("writes the place's name in white after the icons", async () => {
    await render(<MapGroupPin kinds={['party', 'official']} label="학생회관" />);

    expect(screen.getByText('학생회관')).toHaveStyle({ color: color.onPrimary });
  });
});
