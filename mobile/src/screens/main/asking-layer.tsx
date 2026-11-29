/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LatLng } from '@/api/types';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { ASKING_HALO, AskingHalo } from '@/design-system';
import { inView, type MapCamera, type Size } from '@/map';

// A mark that asks for the User's answer, a received invitation's: where it stands and its colour.
export interface AskingMark {
  id: string;
  position: LatLng;
  ink: string;
}

const OUT_MS = 150;
const IN_MS = 250;
// A finger that moved the map a little, or a move of the app's that left the camera where it was, brings no rest.
const REST_WITHOUT_IDLE_MS = 1500;

interface AskingLayerProps {
  marks: readonly AskingMark[];
  // The camera at rest, from which the halos are placed. Null until the map has rested once.
  camera: MapCamera | null;
  moving: boolean;
  size: Size;
}

// The breathing halos of the marks that ask for an answer (A04 ticket 22), over the map, placed from the camera at
// rest: shown while the map rests, faded out while it moves, as they would stand at the old place. They take no touch.
export function AskingLayer({ marks, camera, moving, size }: AskingLayerProps): ReactElement {
  const shown = useSharedValue(moving ? 0 : 1);
  useEffect(() => {
    shown.value = withTiming(moving ? 0 : 1, { duration: moving ? OUT_MS : IN_MS, easing: Easing.out(Easing.quad) });
  }, [moving, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  return (
    <Animated.View style={[styles.layer, fade]} testID="asking-layer">
      {camera === null
        ? null
        : marks.map(({ id, position, ink }) => {
            const at = inView(position, camera, size);
            const place = { left: at.x - ASKING_HALO / 2, top: at.y - ASKING_HALO / 2 };
            return (
              <View key={id} style={[styles.halo, place]} testID={`asking-halo-${id}`}>
                <AskingHalo ink={ink} />
              </View>
            );
          })}
    </Animated.View>
  );
}

export interface MapRest {
  moving: boolean;
  // The map moves: a finger on it, or a move the app asks.
  moved: () => void;
  // The finger left the map, or the app's move was sent: at rest at the camera's idle, or a while after without one.
  released: () => void;
  // The camera's idle.
  rested: () => void;
}

// Whether the map rests, for what is drawn over it from the camera at rest.
export function useMapRest(): MapRest {
  const [moving, setMoving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  useEffect(() => stop, [stop]);
  const told = useMemo(
    () => ({
      moved: (): void => {
        stop();
        setMoving(true);
      },
      released: (): void => {
        stop();
        timer.current = setTimeout(() => {
          timer.current = null;
          setMoving(false);
        }, REST_WITHOUT_IDLE_MS);
      },
      rested: (): void => {
        stop();
        setMoving(false);
      },
    }),
    [stop],
  );
  return { moving, ...told };
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  halo: { position: 'absolute', width: ASKING_HALO, height: ASKING_HALO },
});
