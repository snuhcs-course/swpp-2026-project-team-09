/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, type RefObject, useCallback, useImperativeHandle, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { CAMPUS_CAMERA, Map, type MapCamera, type MapHandle } from '@/map';
import { launchMapDrawn } from '@/telemetry/launch-timing';
import { useNavCoverOnMain } from '../shell/main-tab-bar';
import { AskingLayer, type MapRest, useMapRest } from './asking-layer';
import { mapInset, type Room } from './layout';
import type { MapContents } from './use-answer-map';
import type { MainMap } from './use-main-map';
import type { MapTouches } from './use-pressed-place';
import { notePress } from '@/telemetry/press-timing';

export interface MainMapViewProps {
  map: MainMap;
  contents: MapContents;
  room: Room;
  // What watches the map's touches and its size, for a press on a building.
  around: MapTouches;
  // What a press on a marker does.
  onPress: (id: string) => void;
  nativeMinLevel: number;
  outerZoom?: number;
}

// The main screen's map with what it draws, as high as the screen, under the navigation too (`useNavCoverOnMain`),
// so that its view keeps one size when the navigation gives way to the answer frame. Its credit opens the sources of
// its data, clear of the navigation while it is shown. The View around it watches its touches for a tap, which
// presses a building.
export function MainMapView({ map, contents, room, around, onPress, ...limits }: MainMapViewProps): ReactElement {
  const { width, height } = useWindowDimensions();
  const covered = useNavCoverOnMain();
  const inset = mapInset(room);
  const rest = useMapRest();
  const handle = useMovesTold(map.ref, rest);
  const { moved, released, rested } = rest;
  const { onCameraIdle } = map;
  const idle = useCallback(
    (camera: MapCamera) => {
      rested();
      launchMapDrawn();
      onCameraIdle(camera);
    },
    [rested, onCameraIdle],
  );
  const touches = {
    ...around,
    onTouchMove: moved,
    onTouchEnd: (event: Parameters<MapTouches['onTouchEnd']>[0]): void => {
      notePress('map-tap');
      released();
      around.onTouchEnd(event);
    },
    onTouchCancel: (): void => {
      released();
      around.onTouchCancel();
    },
  };
  return (
    <View style={[styles.map, { height }]} testID="main-map-touches" {...touches}>
      <Map
        avatars={contents.avatars}
        {...CAMPUS_CAMERA}
        inset={{ ...inset, bottom: inset.bottom + covered }}
        markers={contents.markers}
        {...limits}
        onCameraIdle={idle}
        onCreditPress={() => {
          router.push('/map-sources');
        }}
        onFitZoom={map.onFitZoom}
        onPress={notedPress(onPress)}
        lines={contents.lines}
        ref={handle}
      />
      <AskingLayer camera={map.camera} marks={contents.asking ?? []} moving={rest.moving} size={{ width, height }} />
    </View>
  );
}

// A press on a marker, noted for its timing (`press-timing.ts`) before it is handled.
function notedPress(onPress: (id: string) => void): (id: string) => void {
  return (id) => {
    notePress('map-mark');
    onPress(id);
  };
}

// The map's handle as the screen's moves reach it, each telling the halos that the map moves before it is sent.
function useMovesTold(outer: RefObject<MapHandle | null>, { moved, released }: MapRest): RefObject<MapHandle | null> {
  const inner = useRef<MapHandle>(null);
  useImperativeHandle(
    outer,
    () => ({
      moveCamera: (move): void => {
        moved();
        released();
        inner.current?.moveCamera(move);
      },
      fitTo: (points, options): void => {
        if (points.length > 0) {
          moved();
          released();
        }
        inner.current?.fitTo(points, options);
      },
    }),
    [moved, released],
  );
  return inner;
}

const styles = StyleSheet.create({
  map: { position: 'absolute', top: 0, right: 0, left: 0 },
});
