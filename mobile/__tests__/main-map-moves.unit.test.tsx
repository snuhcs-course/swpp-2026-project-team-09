/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type { LatLng } from '@/api/types';
import { type CameraMove, CAMPUS_BOUNDS, centreOf, type FitOptions, ZOOM_OFFSET, furthestZoom } from '@/map';
import { MAX_ZOOM } from '@/map/campus';
import { type MainMap, useMainMap } from '@/screens/main/use-main-map';

const FIT = 15;
const CENTRE = centreOf(CAMPUS_BOUNDS);
const LIBRARY: LatLng = { latitude: 37.4598, longitude: 126.9521 };

interface Opened {
  map: () => MainMap;
  // What the map was asked, in order.
  moves: CameraMove[];
  fits: { points: readonly LatLng[]; options?: FitOptions }[];
  // The map opens: it tells its fit zoom and then where its camera rests.
  ready: () => Promise<void>;
  rest: (zoom: number) => Promise<void>;
}

// The main screen's map with a native map's handle that only records what it is asked.
async function open(): Promise<Opened> {
  const moves: CameraMove[] = [];
  const fits: Opened['fits'] = [];
  const { result } = await renderHook(() => useMainMap());
  const map = (): MainMap => result.current;
  map().ref.current = {
    moveCamera: (move): void => {
      moves.push(move);
    },
    fitTo: (points, options): void => {
      fits.push({ points, options });
    },
  };
  const rest = async (zoom: number): Promise<void> => {
    await act(() => {
      map().onCameraIdle({ centre: CENTRE, zoom });
    });
  };
  const ready = async (): Promise<void> => {
    await act(() => {
      map().onFitZoom(FIT);
    });
    await rest(FIT);
  };
  return { map, moves, fits, ready, rest };
}

describe("a move of the main screen's camera before the map is ready", () => {
  it('is kept and carried out when the map is ready, from the fit zoom the map tells', async () => {
    const { map, moves, ready } = await open();

    map().goTo(LIBRARY, 'close');
    expect(moves).toEqual([]);

    await ready();
    expect(moves).toEqual([{ centre: LIBRARY, zoom: FIT + ZOOM_OFFSET.close, animated: true }]);
  });

  it('is replaced by a later one: only the last is carried out, once', async () => {
    const { map, moves, ready, rest } = await open();

    map().goTo(LIBRARY, 'close');
    map().showCampus();
    await ready();
    await rest(FIT);

    expect(moves).toEqual([{ centre: CENTRE, zoom: FIT, animated: true }]);
  });

  it('does not change the zoom that the zoom buttons count from', async () => {
    const { map, moves, ready } = await open();
    map().goTo(LIBRARY, 'close');
    await ready();
    moves.length = 0;

    // The camera is on its way to the close level: one step out and one step in come back to it.
    map().zoomBy(-1);
    map().zoomBy(1);

    expect(moves.map(({ zoom }) => zoom)).toEqual([
      FIT + ZOOM_OFFSET.close - ZOOM_OFFSET.step,
      FIT + ZOOM_OFFSET.close,
    ]);
  });
});

describe("a move of the main screen's camera that changes nothing", () => {
  // P06 ticket 110: the buttons stop at the map's furthest zoom (`furthestZoom`), further out than the fit zoom.
  it('is not counted: zoom out at the furthest zoom and then zoom in is one step in', async () => {
    const { map, moves, ready, rest } = await open();
    await ready();
    await rest(furthestZoom(FIT));
    moves.length = 0;

    map().zoomBy(-1);
    map().zoomBy(1);

    expect(moves.map(({ zoom }) => zoom)).toEqual([furthestZoom(FIT), furthestZoom(FIT) + ZOOM_OFFSET.step]);
  });

  it('goes out past the fit zoom from where the map opens, to the furthest zoom and no further', async () => {
    const { map, moves, ready } = await open();
    await ready();

    map().zoomBy(-1);
    map().zoomBy(-1);

    expect(moves.map(({ zoom }) => zoom)).toEqual([FIT - ZOOM_OFFSET.step, furthestZoom(FIT)]);
  });

  it('counts a second press from the first while the camera is still moving', async () => {
    const { map, moves, ready, rest } = await open();
    await ready();

    map().zoomBy(1);
    map().zoomBy(1);
    expect(moves.map(({ zoom }) => zoom)).toEqual([FIT + ZOOM_OFFSET.step, FIT + 2 * ZOOM_OFFSET.step]);

    // Where the camera really rests is where the next press counts from.
    await rest(FIT + 1);
    map().zoomBy(-1);
    expect(moves.at(-1)?.zoom).toBeCloseTo(FIT + 1 - ZOOM_OFFSET.step, 6);
  });
});

// The navigation, shown here, covers this much of the map's bottom: its 64 and 16 for a phone without a bar of its own.
const NAV = 80;

describe("a fit of the main screen's camera", () => {
  const PADDING = { top: 10, right: 20, bottom: 30, left: 40 };

  it('is kept like a move until the map is ready, and comes no closer than the "pins" level', async () => {
    const { map, fits, ready } = await open();

    map().fitTo([CENTRE, LIBRARY], PADDING);
    expect(fits).toEqual([]);

    await ready();
    expect(fits).toEqual([
      {
        points: [CENTRE, LIBRARY],
        options: { padding: { ...PADDING, bottom: 30 + NAV }, maxZoom: FIT + ZOOM_OFFSET.pins, animated: true },
      },
    ]);
  });

  it('is what the zoom buttons count from, before the camera rests', async () => {
    const { map, moves, ready, rest } = await open();
    await ready();

    map().fitTo([CENTRE, LIBRARY], PADDING);
    map().zoomBy(1);
    expect(moves.map(({ zoom }) => zoom)).toEqual([FIT + ZOOM_OFFSET.pins + ZOOM_OFFSET.step]);

    // A fit that ended further out is counted from where it rests.
    await rest(FIT + 0.2);
    map().zoomBy(1);
    expect(moves.at(-1)?.zoom).toBeCloseTo(FIT + 0.2 + ZOOM_OFFSET.step, 6);
  });
});

// P06-132: a group of marks over several places is pressed to part them. Its members may be closer than the "pins"
// level parts, so the fit goes as close as the closest zoom, where the merge rule decides whether a fit parts them.
describe("a fit of the main screen's camera for a group of marks", () => {
  it('may come as close as the closest zoom', async () => {
    const { map, fits, ready } = await open();
    await ready();

    map().fitGroup([CENTRE, LIBRARY], { top: 10, right: 20, bottom: 30, left: 40 });

    expect(fits.map(({ options }) => options?.maxZoom)).toEqual([MAX_ZOOM]);
  });
});

// Partitions: a fit for an answer, against the route's fit above, which stops at the "pins" level.
describe("a fit of the main screen's camera for an answer", () => {
  it('comes no closer than the "close" level', async () => {
    const { map, fits, ready } = await open();
    await ready();

    map().fitAnswer([CENTRE, LIBRARY], { top: 156, right: 64, bottom: 56, left: 64 });

    expect(fits).toEqual([
      {
        points: [CENTRE, LIBRARY],
        options: {
          padding: { top: 156, right: 64, bottom: 56 + NAV, left: 64 },
          maxZoom: FIT + ZOOM_OFFSET.close,
          animated: true,
        },
      },
    ]);
  });
});

// Partitions: a move to a camera, inside the zooms the map allows; one further out than the fit zoom, as an answer's
// camera may go, which the map's own rules hold.
describe("a move of the main screen's camera to a camera", () => {
  it('goes to its centre and its zoom', async () => {
    const { map, moves, ready } = await open();
    await ready();

    map().moveTo({ centre: LIBRARY, zoom: FIT + 0.3 });

    expect(moves).toEqual([{ centre: LIBRARY, zoom: FIT + 0.3, animated: true }]);
  });

  it('goes to a zoom further out than the fit zoom', async () => {
    const { map, moves, ready } = await open();
    await ready();

    map().moveTo({ centre: LIBRARY, zoom: FIT - 0.3 });

    expect(moves).toEqual([{ centre: LIBRARY, zoom: FIT - 0.3, animated: true }]);
  });
});
