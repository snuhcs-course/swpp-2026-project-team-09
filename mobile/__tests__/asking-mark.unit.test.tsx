/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { AskingHalo, color, kindTone, MapMarkBadge } from '@/design-system';
import type { CardView } from '@/features/map/adapter';
import type { InterestMark } from '@/features/map/interest-marks';
import { invitationCards } from '@/features/map/invitation-cards';
import { inView, type MapCamera, type ZoomDetail } from '@/map';
import { AskingLayer, useMapRest } from '@/screens/main/asking-layer';
import { askingMarks } from '@/screens/main/use-things';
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
        right: 0,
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

    expect(screen.getByTestId('asks-dot')).toHaveStyle({ top: 4, left: 0 });
    expect(screen.getByTestId('asks-dot')).not.toHaveStyle({ right: 0 });
  });
});

describe('the marks that ask for an answer', () => {
  it("are the invitations with a place, at their place, in a 파티's colour, and none once answered", () => {
    const placed = invitationCards([{ ...RECEIVED, nextSubQuest: NEXT }]);

    expect(askingMarks(placed)).toEqual([{ id: placed[0]?.id, position: HALL, ink: color.snuBlue }]);
    expect(askingMarks(invitationCards([RECEIVED]))).toEqual([]);
    expect(askingMarks(invitationCards([]))).toEqual([]);
  });

  it("are the marks newly posted too, in their kind's colour, but not a group's or merged events' from far away", () => {
    const cards = [
      card('event:e1', 'global-event', { type: 'place', place: 'official' }),
      card('place:p1', 'place-group', { type: 'group', kinds: ['official', 'party'] }),
      card('event-cluster:c1', 'event-cluster', { type: 'place', place: 'official' }),
      card('event:e2', 'global-event', { type: 'place', place: 'official' }),
    ];
    const marks = new Map(['event:e1', 'place:p1', 'event-cluster:c1'].map((id) => [id, fresh(id)]));
    const ids = (detail: ZoomDetail): string[] => askingMarks(cards, marks, detail).map(({ id }) => id);

    expect(askingMarks(cards, marks, 'pins')[0]).toEqual({ id: 'event:e1', position: HALL, ink: kindTone.event.ink });
    expect(ids('pins')).toEqual(['event:e1', 'place:p1', 'event-cluster:c1']);
    expect(ids('overview')).toEqual(['event:e1']);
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
  const marks = [{ id: 'invitation:i1', position: HALL, ink: color.snuBlue }];

  it("stand on the marks' centres, from the camera at rest, and take no touch", async () => {
    await render(<AskingLayer camera={CAMERA} marks={marks} moving={false} size={SIZE} />);
    const at = inView(HALL, CAMERA, SIZE);

    expect(screen.getByTestId('asking-layer')).toHaveStyle({ pointerEvents: 'none' });
    expect(getAnimatedStyle(screen.getByTestId('asking-layer'))).toMatchObject({ opacity: 1 });
    expect(screen.getByTestId('asking-halo-invitation:i1')).toHaveStyle({ left: at.x - 42, top: at.y - 42 });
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

  it('draw nothing before the map has rested once', async () => {
    await render(<AskingLayer camera={null} marks={marks} moving={false} size={SIZE} />);

    expect(screen.queryByTestId('asking-halo-invitation:i1')).toBeNull();
  });
});

// The emulator, 2026-11-30: a breath eased inside an interpolation of the native driver threw "Interpolation property
// 'easing' is not supported". The breath runs on the UI thread with each half eased.
describe('the breath of a halo', () => {
  afterEach(() => {
    mockMotion = false;
    jest.useRealTimers();
  });

  it('grows from .82 to 1.06 and brightens from .55 to 1 in 1.3 s, and back', async () => {
    mockMotion = true;
    jest.useFakeTimers();
    await render(<AskingHalo ink={color.snuBlue} testID="halo" />);

    expect(getAnimatedStyle(screen.getByTestId('halo'))).toMatchObject({ opacity: 0.55, transform: [{ scale: 0.82 }] });
    await act(() => {
      jest.advanceTimersByTime(1300);
    });
    expect(getAnimatedStyle(screen.getByTestId('halo'))).toMatchObject({ opacity: 1, transform: [{ scale: 1.06 }] });
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(getAnimatedStyle(screen.getByTestId('halo'))).toMatchObject({ opacity: 0.55, transform: [{ scale: 0.82 }] });
  });

  it('stands still while the phone asks for less motion', async () => {
    jest.useFakeTimers();
    await render(<AskingHalo ink={color.snuBlue} testID="halo" />);
    const still = getAnimatedStyle(screen.getByTestId('halo'));
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(getAnimatedStyle(screen.getByTestId('halo'))).toEqual(still);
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
});
