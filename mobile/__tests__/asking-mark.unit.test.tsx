/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { color, kindTone, MapMarkBadge } from '@/design-system';
import type { CardView } from '@/features/map/adapter';
import type { InterestMark } from '@/features/map/interest-marks';
import { invitationCards } from '@/features/map/invitation-cards';
import { inView, type MapCamera, type MarkerImage, type ZoomDetail } from '@/map';
import { AskingLayer, useMapRest } from '@/screens/main/asking-layer';
import { askingMarks, markBox, type Things, useThings } from '@/screens/main/use-things';
import { RECEIVED } from './support/invitation-cards';
import { GATE, HALL } from './support/map-sources';

// The user's decision of 2026-11-30 (A04 ticket 22, "가안 · 남색 후광 + 붉은 점"): a mark that asks for the User's
// answer, a received invitation's first, carries a red dot at its upper right, with no glyph, in its picture; and while
// the map rests, a breathing halo in the mark's own colour stands behind it, placed from the camera at rest. It fades
// out the moment the map is touched or moved by the app, and back at the next rest; it takes no touch. An answered
// invitation leaves the map, its halo with it. Partitions: the badge of a mark that asks and of a fresh one; an
// invitation with a place, one without, and none left; the layer at rest, moving, and with no camera; the rest after an
// idle and after a finger with no idle.

let mockMotion = false;
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => !mockMotion,
  useMotionAllowed: (): boolean => mockMotion,
  useReduceMotionSetting: (): boolean => !mockMotion,
}));

const SIZE = { width: 390, height: 844 };
const CAMERA: MapCamera = { centre: HALL, zoom: 16 };
const NEXT = { id: 's1', title: '저녁', startsAt: '2026-10-06T17:40:00+09:00', endsAt: null, place: GATE };

describe('the badge of a mark that asks for an answer', () => {
  it('is a red dot at its upper right with no "!", for an invitation and for a mark newly posted alike', async () => {
    await render(
      <>
        <MapMarkBadge asks form="dot">
          <Text>파티</Text>
        </MapMarkBadge>
        <MapMarkBadge form="dot" fresh>
          <Text>행사</Text>
        </MapMarkBadge>
      </>,
    );

    const dots = screen.getAllByTestId('asks-dot');
    expect(dots).toHaveLength(2);
    for (const dot of dots) {
      expect(dot).toHaveStyle({
        top: 4,
        right: 4,
        width: 13,
        height: 13,
        borderWidth: 2,
        backgroundColor: color.danger,
      });
    }
    expect(screen.queryByText('!')).toBeNull();
  });

  it('moves to the upper left on a pin whose count stands at its upper right, so the count stays readable', async () => {
    await render(
      <MapMarkBadge counted form="dot" fresh>
        <Text>행사 3</Text>
      </MapMarkBadge>,
    );

    expect(screen.getByTestId('asks-dot')).toHaveStyle({ top: 4, left: 4 });
    expect(screen.getByTestId('asks-dot')).not.toHaveStyle({ right: 4 });
  });
});

describe("a mark's box, for its halo", () => {
  it('is its picture less the clear room around the look and the dot', () => {
    const image: MarkerImage = {
      look: 'party:pin',
      view: { kind: 'party', form: 'pin' },
      uri: 'file:///a.png',
      width: 94,
      height: 56,
      anchor: { x: 0.5, y: 0.5 },
    };

    expect(markBox(image)).toEqual({ width: 58, height: 20 });
    expect(markBox({ ...image, width: 0, height: 0 })).toBeNull();
  });
});

describe('the marks that ask for an answer', () => {
  it("are the invitations with a place, at their place, in a 파티's colour, and none once answered", () => {
    const placed = invitationCards([{ ...RECEIVED, nextSubQuest: NEXT }]);

    expect(askingMarks(placed)).toEqual([{ id: placed[0]?.id, position: HALL, ink: color.snuBlue }]);
    expect(askingMarks(invitationCards([RECEIVED]))).toEqual([]);
    expect(askingMarks(invitationCards([]))).toEqual([]);
  });

  // P06-96: a received invitation at a place with other things is one of the pill's things; the pill carries its halo.
  it("are a group's pill when a received invitation is among its things, at every level", () => {
    const group = {
      ...card('place:p1', 'place-group', { type: 'group', kinds: ['party', 'dining'] }),
      choices: [{ id: 'invitation:i1', kind: 'party', title: '저녁', detail: '' }] satisfies CardView['choices'],
    };
    const invitation = {
      ...card('invitation:i1', 'invitation', { type: 'place', place: 'party', asks: true }),
      within: 'place:p1',
    };

    expect(askingMarks([group, invitation])).toEqual([{ id: 'place:p1', position: HALL, ink: kindTone.party.ink }]);
  });
});

// The user's decision of 2026-11-30 (map-marks proposal, "가로 진행하자"): the halo is for a mark that waits for the
// User's answer alone. A mark newly posted for the User keeps its red dot and has no halo, at every level.
const looks = (things: Things): string[] => things.markers.map(({ image }) => image.look);
const ids = (things: Things): string[] => things.asking.map(({ id }) => id);

describe('the halo against the red dot', () => {
  const pill = card('place:p1', 'place-group', { type: 'group', kinds: ['official', 'party'] });
  const invitation = {
    ...card('invitation:i1', 'invitation', { type: 'place', place: 'party', asks: true }),
    within: 'place:p1',
  };
  const asked = {
    ...pill,
    choices: [{ id: 'invitation:i1', kind: 'party', title: '저녁', detail: '' }] satisfies CardView['choices'],
  };

  it.each<ZoomDetail>(['overview', 'pins', 'names'])('is not on a fresh mark, which keeps its dot (%s)', async (at) => {
    const { result } = await renderHook(() => useThings([pill], at, null, new Map([['place:p1', fresh('place:p1')]])));

    expect(looks(result.current)).toEqual([expect.stringContaining('fresh')]);
    expect(ids(result.current)).toEqual([]);
  });

  it('is on a mark that asks, with its dot, and both go once the invitation is answered', async () => {
    const asking = await renderHook(() => useThings([asked, invitation], 'pins', null));
    const answered = await renderHook(() => useThings([pill], 'pins', null));

    expect(looks(asking.result.current)).toEqual([expect.stringContaining('asks')]);
    expect(ids(asking.result.current)).toEqual(['place:p1']);
    expect(looks(answered.result.current)).toEqual([expect.not.stringContaining('asks')]);
    expect(ids(answered.result.current)).toEqual([]);
  });
});

function fresh(id: string): InterestMark {
  return { id, title: '', name: '', look: 'fresh', items: [], events: [], parties: [] };
}

function card(id: string, kind: CardView['kind'], mark: CardView['mark']): CardView {
  const marker = { name: id, short: id, count: 0, minutesOld: null };
  return { id, kind, mark, marker, subLabel: '', title: id, lines: [], primary: null, secondary: null, position: HALL };
}

describe('the halos of the marks that ask', () => {
  const marks = [{ id: 'invitation:i1', position: HALL, ink: color.snuBlue, box: { width: 70, height: 32 } }];

  it("hug the marks' own boxes, centred on them from the camera at rest, and take no touch", async () => {
    await render(<AskingLayer camera={CAMERA} marks={marks} moving={false} size={SIZE} />);
    const at = inView(HALL, CAMERA, SIZE);

    expect(screen.getByTestId('asking-layer')).toHaveStyle({ pointerEvents: 'none' });
    expect(getAnimatedStyle(screen.getByTestId('asking-layer'))).toMatchObject({ opacity: 1 });
    expect(screen.getByTestId('asking-halo-invitation:i1')).toHaveStyle({
      left: at.x - 35,
      top: at.y - 16,
      width: 70,
      height: 32,
    });
  });

  it('fade out while the map moves, and back at its next rest', async () => {
    jest.useFakeTimers();
    const view = await render(<AskingLayer camera={CAMERA} marks={marks} moving={false} size={SIZE} />);

    await view.rerender(<AskingLayer camera={CAMERA} marks={marks} moving size={SIZE} />);
    await act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(getAnimatedStyle(screen.getByTestId('asking-layer'))).toMatchObject({ opacity: 0 });
    await view.rerender(<AskingLayer camera={CAMERA} marks={marks} moving={false} size={SIZE} />);
    await act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(getAnimatedStyle(screen.getByTestId('asking-layer'))).toMatchObject({ opacity: 1 });
    jest.useRealTimers();
  });

  it('lie around a pill that stands on its tail, lifted from its place by the tail and half the pill', async () => {
    const pill = [{ id: 'place:p1', position: HALL, ink: color.snuBlue, box: { width: 70, height: 32 }, lift: 22 }];
    await render(<AskingLayer camera={CAMERA} marks={pill} moving={false} size={SIZE} />);
    const at = inView(HALL, CAMERA, SIZE);

    expect(screen.getByTestId('asking-halo-place:p1')).toHaveStyle({ left: at.x - 35, top: at.y - 22 - 16 });
  });

  it('draw nothing before the map has rested once', async () => {
    await render(<AskingLayer camera={null} marks={marks} moving={false} size={SIZE} />);

    expect(screen.queryByTestId('asking-halo-invitation:i1')).toBeNull();
  });
});

describe('whether the map rests, for the halos', () => {
  it("moves from a finger or a move of the app's, and rests at the idle, or a while after the finger leaves", async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useMapRest());

    await act(() => {
      result.current.moved();
    });
    expect(result.current.moving).toBe(true);
    await act(() => {
      result.current.rested();
    });
    expect(result.current.moving).toBe(false);
    await act(() => {
      result.current.moved();
      result.current.released();
      jest.advanceTimersByTime(1400);
    });
    expect(result.current.moving).toBe(true);
    await act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(result.current.moving).toBe(false);
    jest.useRealTimers();
  });

  // The emulator, 2026-11-30: a pan at the campus's edge that the camera's rules put back where it was brings no idle,
  // and the native map took the finger with no touch end, so the halos stayed hidden.
  it('rests a while after the last move, with no finger lifted and no idle', async () => {
    jest.useFakeTimers();
    const { result } = await renderHook(() => useMapRest());

    await act(() => {
      result.current.moved();
      jest.advanceTimersByTime(1000);
      result.current.moved();
      jest.advanceTimersByTime(1400);
    });
    expect(result.current.moving).toBe(true);
    await act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(result.current.moving).toBe(false);
    jest.useRealTimers();
  });
});
