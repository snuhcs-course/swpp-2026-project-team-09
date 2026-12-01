/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, renderHook, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import type { LatLng } from '@/api/types';
import { MapFacePill, MapGroupPin, mapMark } from '@/design-system';
import type { CardView } from '@/features/map/adapter';
import { faceGroupId, withFaceGroups, withoutFaceGroups } from '@/features/map/face-groups';
import { shownCardOf } from '@/features/map/place-tabs';
import { Head } from '@/screens/main/card-head';
import { useThings } from '@/screens/main/use-things';

// Friends at exactly one point are one pill of their faces (P06-176, the owner, 2026-12-01): those who share only the
// building they are in stand at its one point and covered each other whole. Three faces at most and "+N"; a press opens
// the first one's card, whose head has a small round for each other; faces only near each other stay apart, and a face
// never joins a place's mark. Partitions: one face, two and five at one point, two near; a place's thing at the point.

const LIBRARY = { latitude: 37.4596, longitude: 126.9519 };
const NEAR = { latitude: 37.45962, longitude: 126.9519 };

function friend(id: string, name: string, position: LatLng): CardView {
  return {
    id: `friend:${id}`,
    kind: 'friend',
    mark: { type: 'person', id, name, photo: null, presence: 'free', stale: false },
    marker: { name, short: name, count: 0, minutesOld: null },
    subLabel: '',
    title: name,
    lines: [{ icon: 'pin', text: '62동' }],
    primary: null,
    secondary: null,
    position,
  };
}

const study: CardView = {
  ...friend('s', '중앙도서관', LIBRARY),
  id: 'study:62',
  kind: 'study',
  mark: { type: 'place', place: 'library' },
};

describe('faces at one point', () => {
  it('are one pill, the group where the first face was, each face within it', () => {
    const cards = withFaceGroups([friend('a', '김지민', LIBRARY), friend('b', '이민준', LIBRARY)]);

    expect(cards.map(({ id, within }) => [id, within])).toEqual([
      [faceGroupId({ position: LIBRARY }), undefined],
      ['friend:a', faceGroupId({ position: LIBRARY })],
      ['friend:b', faceGroupId({ position: LIBRARY })],
    ]);
    expect(cards[0]?.mark).toMatchObject({ type: 'faces', faces: [{ name: '김지민' }, { name: '이민준' }] });
  });

  it('open the first face, with a small round for the other', () => {
    const cards = withFaceGroups([friend('a', '김지민', LIBRARY), friend('b', '이민준', LIBRARY)]);
    const { shown, tabs } = shownCardOf(cards, cards[0] ?? null);

    expect(shown?.id).toBe('friend:a');
    expect(tabs?.choices.map(({ id, kind }) => [id, kind])).toEqual([
      ['friend:a', 'person'],
      ['friend:b', 'person'],
    ]);
  });

  // While an answer, a Lookup, a scene or a question is on the map, every Friend is their own face again, to be drawn,
  // picked and found one by one (#975's review).
  it('come apart again, each face as it was', () => {
    const people = [study, friend('a', '김지민', LIBRARY), friend('b', '이민준', LIBRARY)];

    expect(withoutFaceGroups(withFaceGroups(people))).toEqual(people);
  });

  it('leave one face, faces only near each other, and a place at the point as they are', () => {
    const one = [friend('a', '김지민', LIBRARY)];
    const near = [friend('a', '김지민', LIBRARY), friend('b', '이민준', NEAR)];
    const withPlace = [study, friend('a', '김지민', LIBRARY)];

    expect(withFaceGroups(one)).toEqual(one);
    expect(withFaceGroups(near)).toEqual(near);
    expect(withFaceGroups(withPlace)).toEqual(withPlace);
  });
});

describe('a pill of faces among the other marks', () => {
  // The map draws every Avatar above every marker: the pill is a person's mark, so it stands over a place's round
  // beside it, as one face does (the owner's emulator check, 2026-12-01: a study round covered 지호).
  it('stand among the Avatars, above the places beside them', async () => {
    const cards = withFaceGroups([study, friend('a', '김지민', LIBRARY), friend('b', '이민준', LIBRARY)]);
    const { result } = await renderHook(() => useThings(cards, 'names', null));

    expect(result.current.avatars.map(({ id }) => id)).toContain(faceGroupId({ position: LIBRARY }));
    expect(result.current.markers.map(({ id }) => id)).toEqual(['study:62']);
  });

  // No words under a face, near or far: a person's mark is its face alone, as a place's is its round (the owner,
  // 2026-12-01); who it is, and how old the position is, the card says.
  it('carry no name under a face, even up close', async () => {
    const { result } = await renderHook(() => useThings([friend('a', '김지민', LIBRARY)], 'names', null));

    expect(result.current.avatars.map(({ id, text }) => [id, text])).toEqual([['friend:a', undefined]]);
  });

  // The head's small rounds are one size: a face is as large as a place's round and "+n" (the owner, 2026-12-01).
  it("give each other face in the head a place's round's size", async () => {
    const cards = withFaceGroups([friend('a', '김지민', LIBRARY), friend('b', '이민준', LIBRARY)]);
    const { shown, tabs } = shownCardOf(cards, cards[0] ?? null);
    if (shown === null || tabs === null) {
      throw new Error('no card');
    }
    await render(<Head card={shown} onClose={jest.fn<undefined, []>()} others={tabs.choices.slice(1)} />);

    expect(StyleSheet.flatten(screen.getByTestId('choice:friend:b:face').props.style)).toMatchObject({
      width: 32,
      height: 32,
    });
  });
});

function face(name: string): { name: string; photo: null; tone: 'free'; stale: boolean } {
  return { name, photo: null, tone: 'free', stale: false };
}

describe('the pill of faces', () => {
  it('draws three faces and "+N" for the rest, read by their names', async () => {
    await render(<MapFacePill faces={[face('김지민'), face('이민준'), face('박서연')]} more={2} />);

    expect(screen.getByLabelText('김지민, 이민준, 박서연 외 2명')).toBeOnTheScreen();
    expect(screen.getByText('+2')).toBeOnTheScreen();
    expect(screen.getByText('지민')).toBeOnTheScreen();
  });

  it('is a mark high, 32 close and 24 far', async () => {
    const { rerender } = await render(<MapFacePill faces={[face('김지민'), face('이민준')]} more={0} />);
    expect(screen.queryByText(/^\+/u)).toBeNull();

    await rerender(<MapFacePill faces={[face('김지민'), face('이민준')]} more={0} small />);
    expect(screen.getByTestId('face-pill')).toBeOnTheScreen();
  });
});

// "+N" is a mark's number, 13 close and 11 far, in a pill of faces and in a pill of kinds alike (the owner, 2026-12-01:
// it was 11 and 9, smaller than the faces' letters beside it).
describe('the "+N" of a pill', () => {
  it("is a mark's number in size", async () => {
    const faces = [face('김지민'), face('이민준'), face('박서연')];
    const kinds = ['official', 'party', 'quest', 'dining', 'library'] as const;

    const { rerender } = await render(<MapFacePill faces={faces} more={2} />);
    expect(screen.getByText('+2')).toHaveStyle({ fontSize: mapMark.number.normal });
    await rerender(<MapFacePill faces={faces} more={2} small />);
    expect(screen.getByText('+2')).toHaveStyle({ fontSize: mapMark.number.small });
    await rerender(<MapGroupPin kinds={kinds} />);
    expect(screen.getByText('+2')).toHaveStyle({ fontSize: mapMark.number.normal });
    await rerender(<MapGroupPin far kinds={kinds} />);
    expect(screen.getByText('+2')).toHaveStyle({ fontSize: mapMark.number.small });
  });
});
