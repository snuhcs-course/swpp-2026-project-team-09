/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type RefObject, useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { color } from '@/design-system';
import { Map } from './map';
import type { MapCamera, MapHandle, MapProps } from './types';

// The longest a map stays covered after its move to where it opens: a move whose rest never comes shows the map anyway.
const OPENING_MOST_MS = 1500;
// The longest a map stays covered from its mount, the engine's start included: a map whose first rest never comes, as
// one brought back inside its rules too often, which then reports nothing, shows anyway (#818's review).
const STARTING_MOST_MS = 5000;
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

interface Opened {
  opening: Opening;
  // Where the map is in its opening, read by its rests, which come between renders.
  now: RefObject<Opening>;
  go: (next: Opening) => void;
  // The rest withheld while the map moves to where it opens, which the owner hears if the move's own never comes.
  withheld: RefObject<MapCamera | null>;
}

// Where the map is in its opening, and the limits that show it whatever comes: 5 s from the mount with no rest at all,
// the engine's start counted in, and 1.5 s of a move with no rest, telling the rest held back.
function useOpening(onCameraIdle: MapProps['onCameraIdle']): Opened {
  const [opening, setOpening] = useState<Opening>('ready');
  const now = useRef<Opening>('ready');
  const withheld = useRef<MapCamera | null>(null);
  const go = (next: Opening): void => {
    now.current = next;
    setOpening(next);
  };
  const timedOut = useEffectEvent(() => {
    go('open');
    if (withheld.current !== null) {
      onCameraIdle?.(withheld.current);
    }
  });
  useEffect(() => {
    const limit = { ready: STARTING_MOST_MS, moving: OPENING_MOST_MS, open: null }[opening];
    const most = limit === null ? null : setTimeout(timedOut, limit);
    return (): void => {
      if (most !== null) {
        clearTimeout(most);
      }
    };
  }, [opening]);
  return { opening, now, go, withheld };
}

// A map that opens somewhere else than the campus. A map can only open on the campus (`types.ts`), so one that opens
// at a place is moved there once it is ready, and until it rests there it is covered by its box's colour: no frame of
// the campus shows before the place (A04 ticket 16, the invitation's place sheet). Its own rests are told to
// `onCameraIdle` from where it opens on. It is never left hidden (`useOpening`), and the cover takes no touch (A04
// ticket 17).
export function OpeningMap({ ref, openAt, onCameraIdle, style, ...props }: OpeningMapProps): ReactElement {
  const { opening, now, go, withheld } = useOpening(onCameraIdle);
  return (
    <View style={[styles.box, style]}>
      <Map
        {...props}
        onCameraIdle={(camera) => {
          if (now.current === 'ready') {
            const at = openAt();
            if (at !== null && !same(camera, at)) {
              withheld.current = camera;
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
  // It takes no touch: a pan under it still reaches the map.
  cover: { ...StyleSheet.absoluteFill, backgroundColor: color.surfaceSubtle, pointerEvents: 'none' },
});
