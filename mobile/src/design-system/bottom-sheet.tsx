/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createContext, type ReactElement, type ReactNode, use, useCallback, useMemo, useState } from 'react';
import { Animated, type LayoutChangeEvent, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from './scaled-text';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import Reanimated, { useAnimatedStyle } from 'react-native-reanimated';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useScreenInFront, useScreenLeft } from '@/hooks/use-screen-in-front';
import { useInsets } from './insets';
import { Overlay } from './overlay';
import { type SheetPull, useBodyPan, useScrollTop, useSheetPan, useSheetPull } from './sheet-pull';
import { type SheetBody, SheetBodyContext } from './sheet-scroll';
import { SheetHolders, useSheetId, useSheetPlace } from './sheet-stack';
import { color, radius, space, text } from './tokens';
import { RISE, useSlide } from './use-slide';
import { glassPanel } from './glass';
import { SurfaceBehind } from './surface-behind';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  // The sheet's name, such as "파티 찾기": the scrim is read as "파티 찾기 닫기".
  label: string;
  // The sheet's title and what stays on top with it, closed by a thin rule: with the handle, what drags the sheet. Every
  // sheet with a title gives it here.
  head?: ReactNode;
  // False for a body of wheels to scroll, which a pull down would take from them: then only the handle and the head
  // drag the sheet.
  pullBody?: boolean;
  // True for a body that starts with rows divided by lines: the first starts right at the head's rule, as the rows
  // follow each other, with no room above it (P06 ticket 126).
  rows?: boolean;
  // Kept open but not drawn, for a reason of the caller's. While a screen pushed over the sheet's own screen is in front,
  // the sheet is hidden so by itself.
  hidden?: boolean;
  // The whole sheet's, head and body.
  testID?: string;
  children: ReactNode;
}

// What the sheet shows, its children or its head: while it is open the caller's, and while it slides out what it last
// had open, though its caller has dropped them by then (a 모집글's head is gone the moment its post is closed).
function useLastContent(open: boolean, children: ReactNode): ReactNode {
  const [last, setLast] = useState<ReactNode>(open ? children : null);
  if (open && children !== last) {
    setLast(children);
  }
  return open ? children : last;
}

// Whether the sheet a sheet's content stands in is hidden. A sheet's content is drawn in the overlay above every
// screen, out of its screen's navigation, so a sheet opened from it, such as the place sheet in the room's 일정 sheet,
// is hidden with it.
const InHiddenSheet = createContext(false);

// A screen the sheet opened, such as a 파티's post from a row, is pushed over the sheet's screen. The sheet stays open
// under it with its content and scroll, draws nothing, takes no touch and no back button, and shows again as it was
// once back returns to its screen (P06 tickets 90 and 167). So a sheet opens a screen without closing first. Its screen
// left for another tab, as after 파티 올리기, it closes: it stays only for a back. A sheet opened over it hides it the
// same way until that one closes (`sheet-stack.ts`, P06-201). Over another sheet, whose scrim was down already, its
// scrim neither fades in nor stays while it slides out (`over`).
function useHidden(open: boolean, onClose: () => void, held: boolean): { hidden: boolean; over: boolean; id: string } {
  const inFront = useScreenInFront();
  const inHidden = use(InHiddenSheet);
  const holders = use(SheetHolders);
  const id = useSheetId();
  useScreenLeft(open, onClose);
  const shown = !(held || inHidden || !inFront);
  const { covered, over } = useSheetPlace(id, holders, open, shown);
  return { hidden: !shown || covered, over, id };
}

// How the sheet closes, by one call of `onClose`: Android's back while it is open, and the taps and the drag, which do
// nothing while it slides out. Hidden, it keeps its place for the back button and lets it through.
function useClose(open: boolean, onClose: () => void, hidden: boolean): () => void {
  useBackToClose(open, onClose, { paused: hidden });
  return useCallback(() => {
    if (open && !hidden) {
      onClose();
    }
  }, [open, hidden, onClose]);
}

interface ScrimProps {
  label: string;
  progress: Animated.Value | number;
  sheet: SheetPull;
  onPress: () => void;
}

// The scrim fades in with the slide, and out as the sheet is dragged down.
function Scrim({ label, progress, sheet, onPress }: ScrimProps): ReactElement {
  const { down, height } = sheet;
  const dimmed = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, down.value / Math.max(height.value, 1)) }));
  return (
    <Animated.View style={[styles.layer, { opacity: progress }]}>
      <Reanimated.View style={[styles.layer, dimmed]}>
        <Pressable
          accessibilityLabel={`${label} 닫기`}
          accessibilityRole="button"
          onPress={onPress}
          style={styles.scrim}
        />
      </Reanimated.View>
    </Animated.View>
  );
}

// The handle bar and the head, closed by the rule; a sheet with no title has no head and so no rule, so that every
// sheet reads grip, title, rule, content: a tap on the bar closes the sheet, and a drag on either pulls it.
// The scrim's button is what a screen reader offers.
function Top({ head, pan, onClose }: { head: ReactNode; pan: PanGesture; onClose: () => void }): ReactElement {
  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false}>
        <Pressable accessible={false} onPress={onClose} style={styles.grip} testID="sheet-handle">
          <View style={styles.handle} />
        </Pressable>
        {head === undefined ? null : (
          <>
            <View style={styles.head} testID="sheet-head">
              {head}
            </View>
            <View style={styles.rule} testID="sheet-rule" />
          </>
        )}
      </View>
    </GestureDetector>
  );
}

// Where the sheet stands: on the keyboard while it is up, which covers the phone's own bar, else above that bar.
function useStand(): { keyboard: number; bottom: number } {
  const insets = useInsets();
  const keyboard = useKeyboardHeight(insets.bottom);
  return { keyboard, bottom: keyboard > 0 ? 0 : insets.bottom };
}

// A sheet's title, the same on every sheet: 18 SemiBold in ink. Give it, with what stands beside it, as the `head`.
export function SheetTitle({ children }: { children: ReactNode }): ReactElement {
  return (
    <Text accessibilityRole="header" style={styles.title}>
      {children}
    </Text>
  );
}

// The body's pull, and where a `SheetScroll` inside keeps its scroll.
function useBody(sheet: SheetPull, open: boolean, shown: boolean): SheetBody {
  const scrollTop = useScrollTop(open, shown);
  const pan = useBodyPan(sheet, scrollTop);
  return useMemo(() => ({ pan, scrollTop }), [pan, scrollTop]);
}

// The drags: the sheet's, its handle bar's and head's, and its body's.
function useDrags(
  open: boolean,
  shown: boolean,
  close: () => void,
): { sheet: SheetPull; pan: PanGesture; body: SheetBody } {
  const sheet = useSheetPull(open, shown, close);
  const pan = useSheetPan(sheet);
  const body = useBody(sheet, open, shown);
  return { sheet, pan, body };
}

// The body, under the rule when the sheet has a head. It takes the pull unless `pulls` is false (wheels, a map).
function Body({
  body,
  flush,
  pulls,
  children,
}: {
  body: SheetBody;
  flush: boolean;
  pulls: boolean;
  children: ReactNode;
}): ReactElement {
  const area = (
    <View collapsable={false} style={[styles.body, flush && styles.bodyFlush]} testID="sheet-body">
      {children}
    </View>
  );
  if (!pulls) {
    return area;
  }
  return (
    <SheetBodyContext value={body}>
      <GestureDetector gesture={body.pan}>{area}</GestureDetector>
    </SheetBodyContext>
  );
}

// What the sheet shows and its surface by what lies behind it (P06-183): the glass panel over the map, and over a list
// or a screen opaque white. The overlay draws the content out of its caller's tree, so the content is told again
// whether its sheet is hidden and what lies behind it, for a sheet it opens.
function useContent(
  open: boolean,
  { hidden, id }: { hidden: boolean; id: string },
  children: ReactNode,
): { content: ReactNode; ground: ViewStyle } {
  const behind = use(SurfaceBehind);
  const holders = use(SheetHolders);
  const own = useMemo(() => [...holders, id], [holders, id]);
  const last = useLastContent(open, children);
  const content = (
    <SurfaceBehind value={behind}>
      <SheetHolders value={own}>
        <InHiddenSheet value={hidden}>{last}</InHiddenSheet>
      </SheetHolders>
    </SurfaceBehind>
  );
  return { content, ground: behind === 'map' ? glassPanel : styles.opaque };
}

// A sheet that rises from the bottom over the whole screen, the bottom navigation too, as the frames draw them: a
// handle, its head closed by a thin rule, a top radius of 24 and the scrim. A tap on the scrim or on the handle bar, a
// drag down on the handle bar or the head, a pull down on a body that does not scroll or whose `SheetScroll` is at its
// top (`sheet-pull.ts`), or Android's back button closes it, each by one call of `onClose`, and it slides down with
// what it showed. Content that scrolls in a sheet scrolls in a `SheetScroll`, so that the pull and the scroll share. While the phone's keyboard is up the sheet stands on it, at most 90% of what is left above it, so that a
// search at its top and the first rows under it stay in view.
export function BottomSheet({
  open,
  onClose,
  label,
  head,
  pullBody = true,
  rows,
  hidden: held = false,
  testID,
  children,
}: BottomSheetProps): ReactElement | null {
  const place = useHidden(open, onClose, held);
  const { shown, progress } = useSlide(open);
  const { keyboard, bottom } = useStand();
  const close = useClose(open, onClose, place.hidden);
  const { content, ground } = useContent(open, place, children);
  const top = useLastContent(open, head) ?? undefined;
  const { sheet, pan, body } = useDrags(open, shown, close);
  const { down, height } = sheet;
  const pulled = useAnimatedStyle(() => ({ transform: [{ translateY: down.value }] }));
  const risen = progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] });
  if (!shown) {
    return null;
  }
  return (
    <Overlay>
      {/* Sliding out, it lets touches through to the screen under it. */}
      <View style={[styles.layer, { pointerEvents: open ? 'auto' : 'none' }, place.hidden && styles.hidden]}>
        <Scrim label={label} onPress={close} progress={place.over ? (open ? 1 : 0) : progress} sheet={sheet} />
        <View style={[styles.room, { bottom: keyboard }]} testID="sheet-room">
          <Animated.View style={[styles.room, styles.whole, { transform: [{ translateY: risen }] }]}>
            <Reanimated.View
              accessibilityLabel={label}
              onLayout={({ nativeEvent }: LayoutChangeEvent) => {
                height.value = nativeEvent.layout.height;
              }}
              style={[styles.sheet, ground, { paddingBottom: space[4] + bottom }, pulled]}
              testID={testID}
            >
              <Top head={top} onClose={close} pan={pan} />
              <Body body={body} flush={rows === true || top === undefined} pulls={pullBody}>
                {content}
              </Body>
            </Reanimated.View>
          </Animated.View>
        </View>
      </View>
    </Overlay>
  );
}

// Where a head stands in its sheet: under the handle bar's touch area, inside the sheets' side padding.
export const SHEET_HEAD_INSET = { top: space[6], side: space[5] } as const;

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill },
  hidden: { display: 'none' },
  scrim: { flex: 1, backgroundColor: color.scrim },
  // Where the sheet stands: the whole screen, or what the keyboard leaves of it. Touches above the sheet go to the scrim.
  room: { position: 'absolute', top: 0, right: 0, left: 0, pointerEvents: 'box-none' },
  whole: { bottom: 0 },
  sheet: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    maxHeight: '90%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  opaque: { backgroundColor: color.surface, boxShadow: '0 -4px 24px rgba(14, 19, 48, 0.12)' },
  // The handle's touch area spans the sheet's top.
  grip: { alignItems: 'center', justifyContent: 'center', height: SHEET_HEAD_INSET.top },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: color.border },
  // Every head has the same left edge, the sheets' 20; a body keeps the same side padding.
  head: { paddingHorizontal: SHEET_HEAD_INSET.side, paddingBottom: space[3] },
  title: { ...text.title, color: color.ink },
  // The Assistant's answer card closes its head with the same line (`card-header.tsx`).
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: color.border },
  body: { flexShrink: 1, paddingTop: space[3] },
  // Under the handle alone, with no rule, the content starts as before; rows start at the rule.
  bodyFlush: { paddingTop: 0 },
});
