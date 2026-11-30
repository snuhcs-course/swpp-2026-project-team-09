/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { createRef } from 'react';
import { type MapCamera, type MapHandle, WHOLE_CAMPUS_LEVEL, WHOLE_CAMPUS_ZOOM } from '@/map';
import { useEverydayLimits } from '@/screens/main/use-answer-map';
import type { MainMap } from '@/screens/main/use-main-map';
import { FIRST_CAMERA } from './support/answer-view';

// The emulator's numbers: the everyday map's lowest zoom, the fit zoom the map tells, is 15.26 in its view of 411 by
// 914; the camera of the stored answer's first Plan under the card of 406 rests further out, at 14.9638.
const FIT_ZOOM = 15.26;

function nothing(): void {
  // A move the test does not follow.
}

// A stand-in for the main screen's map resting at `camera`, which records the moves it is asked.
function mapAt(camera: MapCamera, moves: MapCamera[]): MainMap {
  return {
    ref: createRef<MapHandle>(),
    onCameraIdle: nothing,
    onFitZoom: nothing,
    camera,
    fitZoom: FIT_ZOOM,
    detail: 'overview',
    zoomBy: nothing,
    goTo: nothing,
    showCampus: nothing,
    fitTo: nothing,
    fitAnswer: nothing,
    moveTo: (to): void => {
      moves.push(to);
    },
  };
}

interface Given {
  camera: MapCamera;
  // An answer's Plan or a received invitation's way is drawn.
  drawn: boolean;
}

interface Closing {
  limits: () => ReturnType<typeof useEverydayLimits>;
  rerender: (next: Given) => Promise<void>;
}

async function render(moves: MapCamera[], given: Given): Promise<Closing> {
  const { result, rerender } = await renderHook(
    ({ camera, drawn }: Given) => useEverydayLimits(mapAt(camera, moves), drawn),
    { initialProps: given },
  );
  return {
    limits: () => result.current,
    rerender: async (next): Promise<void> => {
      await rerender(next);
    },
  };
}

// Partitions: closed with the camera where an answer's Plan rests (further out than the fit zoom, closer than the whole
// campus), and further out than the whole campus, resting there after the glide or short of it; closed at the whole
// campus's zoom within the 0.01 a native map's measure differs by, and closer. The everyday map goes out to the whole
// campus (WHOLE_CAMPUS_ZOOM, Kakao's level 13; P06 ticket 110), so an answer's camera, which goes no further out than
// its own outer zoom (14.765), stays where it rests.
const EVERYDAY = { nativeMinLevel: WHOLE_CAMPUS_LEVEL, outerZoom: WHOLE_CAMPUS_ZOOM };
const AT_WHOLE: MapCamera = { centre: FIRST_CAMERA.centre, zoom: WHOLE_CAMPUS_ZOOM };
const FAR: MapCamera = { centre: FIRST_CAMERA.centre, zoom: WHOLE_CAMPUS_ZOOM - 0.5 };

describe('the everyday map once an answer is closed', () => {
  it("stays where the answer's camera rests, with the everyday map's limits", async () => {
    const moves: MapCamera[] = [];
    const closing = await render(moves, { camera: FIRST_CAMERA, drawn: true });

    await closing.rerender({ camera: FIRST_CAMERA, drawn: false });

    expect(moves).toEqual([]);
    expect(closing.limits()).toEqual(EVERYDAY);
  });

  it("glides a camera further out than the whole campus in to it, and drops the answer's limits once it rests there", async () => {
    const moves: MapCamera[] = [];
    const closing = await render(moves, { camera: FAR, drawn: true });

    await closing.rerender({ camera: FAR, drawn: false });

    expect(moves).toEqual([AT_WHOLE]);
    expect(closing.limits().nativeMinLevel).toBe(14);

    await closing.rerender({ camera: AT_WHOLE, drawn: false });

    expect(closing.limits()).toEqual(EVERYDAY);
    expect(moves).toEqual([AT_WHOLE]);
  });

  it('glides in again when the camera rests short of the whole campus', async () => {
    const moves: MapCamera[] = [];
    const closing = await render(moves, { camera: FAR, drawn: true });
    await closing.rerender({ camera: FAR, drawn: false });

    await closing.rerender({ camera: { ...FAR, zoom: WHOLE_CAMPUS_ZOOM - 0.2 }, drawn: false });

    expect(moves).toEqual([AT_WHOLE, AT_WHOLE]);
  });

  it.each([
    ['0.005 under the whole campus', WHOLE_CAMPUS_ZOOM - 0.005],
    ['closer than the fit zoom', FIT_ZOOM + 0.5],
  ])("drops the answer's limits at once, with no move, for a camera %s", async (_, zoom) => {
    const moves: MapCamera[] = [];
    const camera = { ...FIRST_CAMERA, zoom };
    const closing = await render(moves, { camera, drawn: true });

    await closing.rerender({ camera, drawn: false });

    expect(closing.limits()).toEqual(EVERYDAY);
    expect(moves).toEqual([]);
  });
});
