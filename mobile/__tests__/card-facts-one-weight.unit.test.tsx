/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type { CardFact } from '@/api/lookup-types';
import { color, text } from '@/design-system';
import type { ShuttleRoute } from '@/api/shuttle-types';
import { targetOfGuide } from '@/features/map/route-target';
import { measureLine, sliceAlong } from '@/features/shuttle/line';
import { Head } from '@/screens/main/card-head';
import { CardFacts } from '@/screens/main/card-facts';

// P06-173 (the owner, 2026-12-01): a card's lines have one weight, a building's and a Friend's too, whose first line the
// server marked strong; how the shuttle is taken is a small line under the shuttle's, with no icon; a Friend's name has
// the room after the face that a place's name has after its round; 길찾기 draws the way the card measured, from where
// it was measured and by the shuttle's ride. Partitions: a strong first fact and a plain one; a fact with an icon and a
// detail without; a person's lead and a place's; a guide with a start and a ride and one without; a ride that passes
// the loop's first point and one that does not.

jest.mock('@/features/events/use-favorite', () => ({
  useFavorite: (): { held: boolean; on: boolean; turn: jest.Mock } => ({ held: true, on: false, turn: jest.fn() }),
}));

function noop(): void {
  // A press the test does not follow.
}

const fact = (icon: CardFact['icon'], words: string, strong = false): CardFact => ({
  icon,
  text: words,
  strong,
  userId: null,
});

describe("a card's facts", () => {
  it('draw the first fact as every other, though the server marked it strong', async () => {
    await render(<CardFacts facts={[fact('route', '셔틀로 15분 · 18:58 도착', true), fact('clock', '19:30까지')]} />);

    for (const words of ['셔틀로 15분 · 18:58 도착', '19:30까지']) {
      expect(screen.getByText(words)).toHaveStyle({ fontFamily: text.body.fontFamily, color: color.inkMuted });
    }
  });

  it('draw a detail fact small under the one above, with no icon, on one line', async () => {
    await render(
      <CardFacts
        facts={[
          fact('route', '셔틀로 15분 · 18:58 도착'),
          { ...fact('route', '18:43 출발 · 경영대 정류장 18:47 탑승'), detail: true },
        ]}
      />,
    );

    const detail = screen.getByText('18:43 출발 · 경영대 정류장 18:47 탑승');
    expect(detail).toHaveProp('numberOfLines', 1);
    expect(detail).toHaveStyle({ fontSize: 12 });
  });
});

describe("a card's head", () => {
  it("leaves the same room after a Friend's face as after a place's round", async () => {
    const { rerender } = await render(
      <Head
        card={{
          mark: { type: 'person', id: 'f1', name: '최유나', photo: null, presence: 'on', stale: false },
          subLabel: '디자인학부',
          title: '최유나',
        }}
        onClose={noop}
      />,
    );
    const person = screen.getByTestId('card-lead');

    await rerender(
      <Head
        card={{ mark: { type: 'place', place: 'dining' }, subLabel: '식당', title: '302동 식당' }}
        onClose={noop}
      />,
    );

    expect(person).toHaveStyle({ marginRight: 12 });
    expect(screen.getByTestId('card-lead')).toHaveStyle({ marginRight: 12 });
  });
});

const at = (
  latitude: number,
  longitude: number,
  label = 'p',
): { placeId: string; label: string; latitude: number; longitude: number } => ({
  placeId: label,
  label,
  latitude,
  longitude,
});

describe('a 길찾기 target', () => {
  it('keeps where the way was measured from and the shuttle it takes', () => {
    expect(
      targetOfGuide({
        kind: 'guide',
        to: at(1, 2, '39동'),
        from: at(3, 4, '정문'),
        ride: { board: at(5, 6), alight: at(7, 8) },
      }),
    ).toEqual({
      title: '39동',
      position: { latitude: 1, longitude: 2 },
      from: { label: '정문', position: { latitude: 3, longitude: 4 } },
      ride: { board: { latitude: 5, longitude: 6 }, alight: { latitude: 7, longitude: 8 } },
    });
  });

  it('is only the place for a guide without them', () => {
    expect(targetOfGuide({ kind: 'guide', to: at(1, 2, '39동') })).toEqual({
      title: '39동',
      position: { latitude: 1, longitude: 2 },
    });
  });
});

describe("the shuttle's ride on its loop", () => {
  const loop = measureLine([
    { latitude: 0, longitude: 0 },
    { latitude: 0.001, longitude: 0 },
    { latitude: 0.002, longitude: 0 },
    { latitude: 0.003, longitude: 0 },
  ] satisfies ShuttleRoute['line']);

  it('runs forward from the boarding point to the alighting point', () => {
    const points = sliceAlong(loop, 50, 250);

    expect(points.at(0)?.latitude).toBeCloseTo(50 / 111_320, 6);
    expect(points.at(-1)?.latitude).toBeCloseTo(250 / 111_320, 6);
    expect(points.map(({ latitude }) => latitude)).toEqual(
      points.map(({ latitude }) => latitude).toSorted((a, b) => a - b),
    );
  });

  it("goes round past the loop's first point when the alighting point is behind", () => {
    const points = sliceAlong(loop, 250, 50);

    expect(points.at(0)?.latitude).toBeCloseTo(250 / 111_320, 6);
    expect(points.at(-1)?.latitude).toBeCloseTo(50 / 111_320, 6);
  });
});
