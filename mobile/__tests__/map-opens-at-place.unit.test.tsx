/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, screen, userEvent } from '@testing-library/react-native';
import type * as React from 'react';
import { type ReactElement, type Ref, useRef } from 'react';
import type * as ReactNative from 'react-native';
import { Pressable, Text } from 'react-native';
import { CAMPUS_CAMERA, type MapCamera, type MapHandle, type MapProps, OpeningMap } from '@/map';
import { usePlaceOnMap } from '@/screens/place-map/place-on-map-sheet';

// The user's phone (2026-11-29, A04 ticket 16): 파티 → 초대 → an invitation's "교수회관 근처 ›" opened the place's sheet,
// whose small map showed the whole campus for a moment and then jumped to the place. A map opens on the campus, the
// only camera it can start at, and the sheet moved it to the place once it was ready. The map is now covered by its
// box until it rests at the place. The map is a stand-in here whose rests the test tells. Partitions: the sheet opened;
// the map ready on the campus; the map at rest at the place. Expected values: covered until the last, with one move,
// to the place at the sheet's zoom.

const mockMap: { props: MapProps | null; moves: unknown[] } = { props: null, moves: [] };

jest.mock('@/map/map', () => {
  const actual = jest.requireActual<Record<string, unknown>>('@/map/map');
  const react = jest.requireActual<typeof React>('react');
  const { View: Box } = jest.requireActual<typeof ReactNative>('react-native');
  return {
    ...actual,
    Map: ({ ref, ...props }: MapProps & { ref?: Ref<MapHandle> }): ReactElement => {
      mockMap.props = props;
      react.useImperativeHandle(ref, () => ({
        moveCamera: (move): void => {
          mockMap.moves.push(move);
        },
        fitTo: (): void => {
          // The sheet fits nothing.
        },
      }));
      return react.createElement(Box, { testID: 'stand-in-map' });
    },
  };
});
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const POINT = { label: '교수회관 근처', position: { latitude: 37.4673, longitude: 126.9505 } };
const CAMPUS: MapCamera = { centre: { latitude: 37.4592, longitude: 126.9522 }, zoom: 15.3 };
const AT_PLACE: MapCamera = { centre: POINT.position, zoom: 17 };

function Opener(): ReactElement {
  const { open, sheet } = usePlaceOnMap();
  return (
    <>
      <Pressable
        onPress={() => {
          open(POINT);
        }}
      >
        <Text>교수회관 근처 ›</Text>
      </Pressable>
      {sheet}
    </>
  );
}

async function rest(camera: MapCamera): Promise<void> {
  await act(() => {
    mockMap.props?.onCameraIdle?.(camera);
  });
}

beforeEach(() => {
  mockMap.props = null;
  mockMap.moves = [];
});

afterEach(() => {
  jest.useRealTimers();
});

describe("a place's small map", () => {
  it('shows nothing of the map until it rests at the place', async () => {
    await render(<Opener />);
    await userEvent.press(screen.getByText('교수회관 근처 ›'));
    expect(screen.getByTestId('map-cover')).toBeOnTheScreen();

    await rest(CAMPUS);
    expect(mockMap.moves).toEqual([AT_PLACE]);
    expect(screen.getByTestId('map-cover')).toBeOnTheScreen();

    await rest(AT_PLACE);
    expect(screen.queryByTestId('map-cover')).toBeNull();
    expect(mockMap.moves).toHaveLength(1);
  });
});

function OpeningStandIn({
  at,
  onCameraIdle,
}: {
  at: MapCamera | null;
  onCameraIdle: (camera: MapCamera) => void;
}): ReactElement {
  const map = useRef<MapHandle>(null);
  return (
    <OpeningMap
      avatars={[]}
      {...CAMPUS_CAMERA}
      lines={[]}
      markers={[]}
      onCameraIdle={onCameraIdle}
      openAt={() => at}
      ref={map}
    />
  );
}

// The same for every map that opens somewhere else than the campus: the place's sheet, the place picker and the
// private zones' map, which open on the User where they are on campus. Partitions: no place to open at; the map ready
// at the place already; a move whose rest never comes. Expected values: shown at the first rest with no move; shown
// with no move; shown after 1.5 s. The owner hears the rests from where the map opens on only.
describe('a map that opens at a camera of its own', () => {
  it('shows the campus at once where there is no place to open at', async () => {
    const heard = jest.fn<undefined, [MapCamera]>();
    await render(<OpeningStandIn at={null} onCameraIdle={heard} />);

    await rest(CAMPUS);

    expect(screen.queryByTestId('map-cover')).toBeNull();
    expect(mockMap.moves).toEqual([]);
    expect(heard).toHaveBeenCalledWith(CAMPUS);
  });

  it('shows a map ready at the place already, with no move', async () => {
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={jest.fn<undefined, [MapCamera]>()} />);

    await rest(AT_PLACE);

    expect(screen.queryByTestId('map-cover')).toBeNull();
    expect(mockMap.moves).toEqual([]);
  });

  it('tells its owner the rests from where it opens on, not the campus before', async () => {
    const heard = jest.fn<undefined, [MapCamera]>();
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={heard} />);

    await rest(CAMPUS);
    expect(heard).not.toHaveBeenCalled();
    await rest(AT_PLACE);

    expect(heard.mock.calls).toEqual([[AT_PLACE]]);
  });

  it('shows the map after 1.5 s when the move never comes to rest, and tells the rest it held back', async () => {
    jest.useFakeTimers();
    const heard = jest.fn<undefined, [MapCamera]>();
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={heard} />);
    await rest(CAMPUS);

    await act(() => {
      jest.advanceTimersByTime(1499);
    });
    expect(screen.getByTestId('map-cover')).toBeOnTheScreen();
    await act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(screen.queryByTestId('map-cover')).toBeNull();
    expect(heard.mock.calls).toEqual([[CAMPUS]]);
  });
});

// #818's review (A04 ticket 17): a map whose first rest never comes, as one the native module brought back inside its
// rules too often, which then reports nothing, stayed covered for good, and the cover took the touches that would
// have moved it. #822's review: the limit must not end the opening of a slow start, which the engine allows up to 10 s.
// Partitions: no first rest; a first rest after 6 s; a touch while the map starts and while it moves. Expected values:
// shown after 12 s, with nothing told; a late first rest still moved to the place; a cover that lets touches through
// while the map starts and takes them while it moves.
describe('a map whose first rest is late or never comes', () => {
  it('shows after 12 s from its mount, telling its owner nothing', async () => {
    jest.useFakeTimers();
    const heard = jest.fn<undefined, [MapCamera]>();
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={heard} />);

    await act(() => {
      jest.advanceTimersByTime(11_999);
    });
    expect(screen.getByTestId('map-cover')).toBeOnTheScreen();
    await act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(screen.queryByTestId('map-cover')).toBeNull();
    expect(heard).not.toHaveBeenCalled();
  });

  it('still goes to the place on a first rest after 6 s', async () => {
    jest.useFakeTimers();
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={jest.fn<undefined, [MapCamera]>()} />);
    await act(() => {
      jest.advanceTimersByTime(6000);
    });

    await rest(CAMPUS);
    expect(mockMap.moves).toEqual([AT_PLACE]);
    expect(screen.getByTestId('map-cover')).toBeOnTheScreen();
    await rest(AT_PLACE);

    expect(screen.queryByTestId('map-cover')).toBeNull();
  });

  it('lets a touch through the cover while the map starts, and takes it while the map moves', async () => {
    await render(<OpeningStandIn at={AT_PLACE} onCameraIdle={jest.fn<undefined, [MapCamera]>()} />);
    expect(screen.getByTestId('map-cover')).toHaveStyle({ pointerEvents: 'none' });

    await rest(CAMPUS);

    expect(screen.getByTestId('map-cover')).not.toHaveStyle({ pointerEvents: 'none' });
  });
});
