/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, use, useEffect, useMemo, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { Button } from './button';
import type { RowAction } from './button-row';
import { glassPanel } from './glass';
import { type Behind, SurfaceBehind } from './surface-behind';
import { color, space } from './tokens';

// How tall the fade over the floor's top edge is, the map cards' too.
export const FLOOR_FADE = space[3];

// The floor's ground: the surface's own, the glass panel over the map and the surface elsewhere (P06-183).
export function floorGround(behind: Behind): string {
  return behind === 'map' ? glassPanel.backgroundColor : color.surface;
}

// How far the footer floor's fade reaches down into the floor, solid there: a fade that ended right on the floor's top
// edge left a row of pixels of the content unfaded under it where the two edges round apart (P06 ticket 198).
export const FLOOR_SEAM = 1;

// A fade from nothing to the surface's ground, over which content passes out of sight. With `into`, its last points are
// the ground itself, laid over the ground below it so that no edge shows between them.
export function FloorFade({
  style,
  testID,
  into = 0,
}: {
  style?: StyleProp<ViewStyle>;
  testID?: string;
  into?: number;
}): ReactElement {
  const ground = floorGround(use(SurfaceBehind));
  const solid = `${String(Math.round((FLOOR_FADE / (FLOOR_FADE + into)) * 1000) / 10)}%`;
  const faded: ViewStyle = {
    height: FLOOR_FADE + into,
    experimental_backgroundImage: `linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, ${ground} ${solid}, ${ground} 100%)`,
  };
  return <View style={[styles.fade, faded, style]} testID={testID} />;
}

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

export interface MoreBelowProps {
  onLayout: (event: LayoutChangeEvent) => void;
  onContentSizeChange: (width: number, height: number) => void;
  onScroll: (event: ScrollEvent) => void;
}

// Whether the content of a scroll has more below what shows, heard from the scroll's own events. It renders again only
// when that changes, not on every scrolled frame. `open` is for an owner that stays mounted while its sheet draws the
// scroll anew at each opening: each opening starts at the top (#986's review).
export function useMoreBelow(open = true): { more: boolean; scrollProps: MoreBelowProps } {
  const [more, setMore] = useState(false);
  const seen = useRef({ view: 0, whole: 0, top: 0 });
  useEffect(() => {
    if (open) {
      seen.current = { view: 0, whole: 0, top: 0 };
    }
  }, [open]);
  const scrollProps = useMemo<MoreBelowProps>(() => {
    const settle = (): void => {
      const { view, whole, top } = seen.current;
      setMore(whole - (top + view) > 1);
    };
    return {
      onLayout: ({ nativeEvent }): void => {
        seen.current.view = nativeEvent.layout.height;
        settle();
      },
      onContentSizeChange: (_width, height): void => {
        seen.current.whole = height;
        settle();
      },
      onScroll: ({ nativeEvent }): void => {
        seen.current = {
          view: nativeEvent.layoutMeasurement.height,
          whole: nativeEvent.contentSize.height,
          top: nativeEvent.contentOffset.y,
        };
        settle();
      },
    };
  }, []);
  return { more, scrollProps };
}

interface FooterFloorProps {
  // The content above has more below what shows: it fades out over the floor's top edge. Otherwise no fade, no line.
  more: boolean;
  // Room under the buttons: the safe area and 16 on a screen; a sheet gives its own.
  bottom?: number;
  children?: ReactNode;
}

// How far the ground laid under a fading floor's buttons reaches below the floor: past a sheet's own padding and the
// phone's bar, to the screen's bottom edge.
export const FLOOR_REACH = 200;

// The ground under bottom buttons, one for every card, sheet and screen (P06-187): sides 16, 12 above the buttons, and
// no colour of its own, so that the surface's ground shows. The content scrolls above it. While it fades, the fade's
// last colour also lies under the buttons and down to the screen's edge: over the map's see-through glass, a fade
// ending on the floor's edge whitened a band that what lies under the sheet showed through again below (P06 ticket
// 198, the owner's phone).
export function FooterFloor({ more, bottom = 0, children }: FooterFloorProps): ReactElement {
  const ground = floorGround(use(SurfaceBehind));
  return (
    <View style={[styles.floor, { paddingBottom: bottom }]} testID="footer-floor">
      {more ? (
        <>
          <View style={[styles.under, { backgroundColor: ground }]} testID="footer-floor-ground" />
          <FloorFade into={FLOOR_SEAM} style={styles.overTop} testID="footer-floor-fade" />
        </>
      ) : null}
      {children}
    </View>
  );
}

// The floor's buttons, by the card button rule (P06-173): the other on the left, outlined and as wide as its words;
// the main on the right, filled navy, filling the rest. A button alone is the main one. A danger one stays outlined red.
export function FloorButtons({
  main: givenMain = null,
  other: givenOther = null,
}: {
  main?: RowAction | null;
  other?: RowAction | null;
}): ReactElement | null {
  const main = givenMain ?? givenOther;
  const other = givenMain === null ? null : givenOther;
  if (main === null) {
    return null;
  }
  return (
    <View style={styles.row} testID="floor-buttons">
      {other === null ? null : (
        <View testID="floor-other">
          <FloorButton action={other} main={false} />
        </View>
      )}
      <View style={styles.main} testID="floor-main">
        <FloorButton action={main} main />
      </View>
    </View>
  );
}

function FloorButton({ action, main }: { action: RowAction; main: boolean }): ReactElement {
  const { label, onPress, busy, disabled, accessibilityLabel, icon, testID, danger } = action;
  return (
    <Button
      busy={busy}
      disabled={disabled}
      full={main}
      {...(icon === undefined ? {} : { icon })}
      {...(accessibilityLabel === undefined ? {} : { label: accessibilityLabel })}
      {...(testID === undefined ? {} : { testID })}
      onPress={onPress}
      size="lg"
      variant={danger === true ? 'danger' : main ? 'primary' : 'secondary'}
    >
      {label}
    </Button>
  );
}

const styles = StyleSheet.create({
  floor: { gap: space[2], paddingTop: space[3], paddingHorizontal: space[4] },
  fade: { pointerEvents: 'none' },
  // Over the last of the content, right above the floor. Not `bottom: '100%'`, which Android lays inside the floor.
  overTop: { position: 'absolute', top: -FLOOR_FADE, right: 0, left: 0 },
  under: { position: 'absolute', top: 0, right: 0, bottom: -FLOOR_REACH, left: 0, pointerEvents: 'none' },
  row: { flexDirection: 'row', gap: space[2] },
  main: { flex: 1 },
});
