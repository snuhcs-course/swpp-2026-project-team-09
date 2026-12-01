/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createContext, type ReactElement, type Ref, use, useEffect, useMemo } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, type ScrollViewProps } from 'react-native';
import { Gesture, GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';

// The sheet a `SheetScroll` stands in: its body's pull, and where it keeps the content's scroll.
export interface SheetBody {
  pan: PanGesture;
  scrollTop: SharedValue<number>;
}

export const SheetBodyContext = createContext<SheetBody | null>(null);

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

// Where the content stands, kept for the sheet as it scrolls and where a drag or a fling of it ends. A scroll that comes
// or goes starts it again at 0: content left with no scroll cannot keep the sheet from the pull (P06 ticket 126).
// It hangs on the shared value alone, the same on every render, not on the body, which each render makes anew.
function useKeepTop(body: SheetBody | null): (event: ScrollEvent) => void {
  const scrollTop = body?.scrollTop ?? null;
  useEffect(() => {
    const reset = (): void => {
      if (scrollTop !== null) {
        scrollTop.value = 0;
      }
    };
    reset();
    return reset;
  }, [scrollTop]);
  return (event) => {
    if (scrollTop !== null) {
      scrollTop.value = Math.max(0, event.nativeEvent.contentOffset.y);
    }
  };
}

// The scroll of a `BottomSheet`'s content: it scrolls as any list does, and once at its top a pull further down moves
// the sheet (`useBodyPan`). Outside a sheet it is a plain ScrollView.
export function SheetScroll({
  onScroll,
  onScrollEndDrag,
  onMomentumScrollEnd,
  ref,
  ...props
}: ScrollViewProps & { ref?: Ref<ScrollView> }): ReactElement {
  const body = use(SheetBodyContext);
  const keep = useKeepTop(body);
  const native = useMemo(
    () => (body === null ? null : Gesture.Native().simultaneousWithExternalGesture(body.pan)),
    [body],
  );
  const scroll = (
    <ScrollView
      scrollEventThrottle={16}
      {...props}
      ref={ref}
      onMomentumScrollEnd={(event) => {
        keep(event);
        onMomentumScrollEnd?.(event);
      }}
      onScroll={(event) => {
        keep(event);
        onScroll?.(event);
      }}
      onScrollEndDrag={(event) => {
        keep(event);
        onScrollEndDrag?.(event);
      }}
    />
  );
  return native === null ? scroll : <GestureDetector gesture={native}>{scroll}</GestureDetector>;
}
