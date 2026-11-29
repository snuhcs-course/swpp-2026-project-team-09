/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type RefObject, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { color } from '@/design-system';
import { Map } from './map';
import type { MapCamera, MapHandle, MapProps } from './types';

// The longest a map stays covered after its move to where it opens: a move whose rest never comes shows the map anyway.
const OPENING_MOST_MS = 1500;
// A camera this close to where the map opens is there already, and a move to it would change nothing and send no rest.
const SAME_DEGREES = 1e-6;
const SAME_ZOOM = 0.01;

type Opening = 'ready' | 'moving' | 'open';

interface OpeningMapProps extends Omit<MapProps, 'ref'> {
  ref: RefObject<MapHandle | null>;
  // Where the map opens, asked once it is ready: a place's close view, the User where they are; null for the campus.
  openAt: () => MapCamera | null;
}

function same(one: MapCamera, other: MapCamera): boolean {
  return (
    Math.abs(one.centre.latitude - other.centre.latitude) < SAME_DEGREES &&
    Math.abs(one.centre.longitude - other.centre.longitude) < SAME_DEGREES &&
    Math.abs(one.zoom - other.zoom) < SAME_ZOOM
  );
}

// A map that opens somewhere else than the campus. A map can only open on the campus (`types.ts`), so one that opens
// at a place is moved there once it is ready, and until it rests there it is covered by its box's colour: no frame of
// the campus shows before the place (A04 ticket 16, the invitation's place sheet). Its own rests are told to
// `onCameraIdle` from where it opens on.
export function OpeningMap({ ref, openAt, onCameraIdle, style, ...props }: OpeningMapProps): ReactElement {
  const [opening, setOpening] = useState<Opening>('ready');
  const now = useRef<Opening>('ready');
  const go = (next: Opening): void => {
    now.current = next;
    setOpening(next);
  };
  useEffect(() => {
    const most =
      opening === 'moving'
        ? setTimeout(() => {
            go('open');
          }, OPENING_MOST_MS)
        : null;
    return (): void => {
      if (most !== null) {
        clearTimeout(most);
      }
    };
  }, [opening]);
  return (
    <View style={[styles.box, style]}>
      <Map
        {...props}
        onCameraIdle={(camera) => {
          if (now.current === 'ready') {
            const at = openAt();
            if (at !== null && !same(camera, at)) {
              go('moving');
              ref.current?.moveCamera(at);
              return;
            }
          }
          if (now.current !== 'open') {
            go('open');
          }
          onCameraIdle?.(camera);
        }}
        ref={ref}
      />
      {opening === 'open' ? null : <View style={styles.cover} testID="map-cover" />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1 },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: color.surfaceSubtle },
});
