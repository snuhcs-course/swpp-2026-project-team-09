/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, type Ref, useCallback, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useRevealFocused } from '@/hooks/use-reveal-focused';
import { useInsets } from './insets';
import { AppBar } from './app-bar';
import { FooterFloor, type MoreBelowProps, useMoreBelow } from './footer-floor';
import { Glass } from './glass';
import { SurfaceBehind } from './surface-behind';
import { color, space } from './tokens';

interface FullScreenPanelProps {
  title: string;
  count?: number;
  // "뒤로" for a screen pushed from the right, "닫기" for one that came up from the bottom.
  leave: { kind: 'back' | 'close'; onPress: () => void };
  // A head as a tab's: the title in the tabs' style at the left and the way out at the right.
  tabHead?: boolean;
  actions?: ReactNode;
  // What stays under the app bar while the body scrolls, such as a row of chips.
  under?: ReactNode;
  // What stays at the bottom, on the footer floor, such as the one 52 primary button of a form (`FloorButtons`).
  footer?: ReactNode;
  // The footer gives its place to the body while the keyboard is up, for a footer nobody needs while typing, as the
  // room's 나가기 under its chat. Otherwise it stands right above the keyboard, as a form's button does.
  footerHidesForKeyboard?: boolean;
  // A grey ground under the app bar, for a body of cards, as 프로필 편집 and 알림 have. The head's rule is its edge.
  subtle?: boolean;
  // The body, for a screen that scrolls it to a part, and how far it is scrolled, for one that keeps that place.
  scrollRef?: Ref<ScrollView>;
  onScroll?: (y: number) => void;
  // On the glass layer's `screen` level instead of white, for a screen the stack shows over the map, which then shows through
  // (`app/(signed-in)/_layout.tsx`, A04 ticket 08). The app bar is clear on it, as the friend panel's is.
  glass?: boolean;
  // A page drawn inside a screen, not a screen of the stack, such as 파티 만들기's 관련 행사 고르기: Android's back then
  // does what its ‹ does, before the screen under it leaves (P06 ticket 62). A screen of the stack is left by the stack.
  inner?: boolean;
  children: ReactNode;
}

// The panel's own hold on its body, and the screen's, if it gave one.
function useBothRefs(given: Ref<ScrollView> | undefined): {
  own: { current: ScrollView | null };
  set: (node: ScrollView | null) => void;
} {
  const own = useRef<ScrollView>(null);
  // The same function from render to render, so that the screen's ref is not cleared and set again each time.
  const set = useCallback(
    (node: ScrollView | null): void => {
      own.current = node;
      if (typeof given === 'function') {
        given(node);
      } else if (given !== undefined && given !== null) {
        given.current = node;
      }
    },
    [given],
  );
  return { own, set };
}

type RevealProps = ReturnType<typeof useRevealFocused>['scrollProps'];
type ScrollProps = Omit<RevealProps, 'onContentSizeChange'> & MoreBelowProps;

// The body's scroll, heard by the panel to keep a focused field in view, and by the screen when it listens.
function usePanelScroll(
  scrollRef: Ref<ScrollView> | undefined,
  onScroll: ((y: number) => void) | undefined,
  keyboardUp: boolean,
): {
  ref: (node: ScrollView | null) => void;
  content: ReturnType<typeof useRevealFocused>['content'];
  scrollProps: ScrollProps;
  // More of the body lies below what shows, which the footer floor fades over.
  more: boolean;
} {
  const scroll = useBothRefs(scrollRef);
  const reveal = useRevealFocused(scroll.own, keyboardUp);
  const floor = useMoreBelow();
  const scrollProps: ScrollProps = { ...reveal.scrollProps, ...heard(reveal.scrollProps, floor.scrollProps, onScroll) };
  return { ref: scroll.set, content: reveal.content, scrollProps, more: floor.more };
}

// The reveal's and the floor's listeners, and the screen's, on one scroll view.
function heard(
  reveal: RevealProps,
  floor: MoreBelowProps,
  onScroll: ((y: number) => void) | undefined,
): Pick<ScrollProps, 'onScroll' | 'onLayout' | 'onContentSizeChange'> {
  return {
    onScroll: (event) => {
      reveal.onScroll(event);
      floor.onScroll(event);
      onScroll?.(event.nativeEvent.contentOffset.y);
    },
    onLayout: (event) => {
      reveal.onLayout(event);
      floor.onLayout(event);
    },
    onContentSizeChange: (width, height) => {
      reveal.onContentSizeChange();
      floor.onContentSizeChange(width, height);
    },
  };
}

interface PanelBodyProps {
  body: ReturnType<typeof usePanelScroll>;
  // Room under the content, above the phone's bar, when no footer stands there.
  padding: number | null;
  subtle: boolean;
  children: ReactNode;
}

function PanelBody({ body, padding, subtle, children }: PanelBodyProps): ReactElement {
  return (
    <ScrollView
      contentContainerStyle={padding === null ? undefined : { paddingBottom: padding }}
      ref={body.ref}
      {...body.scrollProps}
      style={[styles.body, subtle && styles.subtle]}
      testID="full-screen-panel-body"
    >
      <View ref={body.content}>{children}</View>
    </ScrollView>
  );
}

// A screen above the tabs, as the frames draw one: white, an app bar with a way out and the rule under it, as every
// full screen's head has (P06 ticket 149), a body that scrolls and an optional footer on the footer floor, with no
// line over it, inside the phone's safe area. The stack slides it in (`app/(signed-in)/_layout.tsx`). While the
// phone's keyboard is up the panel ends at its top, so that the footer stands right above it and the body, shorter,
// scrolls the field being typed in into view; Android draws the app under the keyboard and moves nothing itself.
export function FullScreenPanel({
  title,
  count,
  leave,
  tabHead = false,
  actions,
  under,
  footer,
  footerHidesForKeyboard = false,
  subtle = false,
  scrollRef,
  onScroll,
  glass = false,
  inner = false,
  children,
}: FullScreenPanelProps): ReactElement {
  useBackToClose(inner, leave.onPress);
  const insets = useInsets();
  const keyboard = useKeyboardHeight(insets.bottom);
  const body = usePanelScroll(scrollRef, onScroll, keyboard > 0);
  // The keyboard covers the phone's own bar.
  const bottom = keyboard > 0 ? 0 : insets.bottom;
  const shown = footer !== undefined && !(footerHidesForKeyboard && keyboard > 0);
  const content = (
    <>
      <AppBar {...{ actions, count, leave, title }} clear={glass} leaveAtEnd={tabHead} />
      {under}
      <PanelBody body={body} padding={shown ? null : bottom} subtle={subtle}>
        {children}
      </PanelBody>
      {shown ? (
        <FooterFloor bottom={space[4] + bottom} more={body.more}>
          {footer}
        </FooterFloor>
      ) : null}
    </>
  );
  if (glass) {
    return (
      <Glass level="screen" style={[styles.glass, { paddingBottom: keyboard }]} testID="full-screen-panel">
        <SurfaceBehind value="map">{content}</SurfaceBehind>
      </Glass>
    );
  }
  return (
    <View style={[styles.screen, { paddingBottom: keyboard }]} testID="full-screen-panel">
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  glass: { flex: 1 },
  body: { flex: 1 },
  subtle: { backgroundColor: color.surfaceSubtle },
});
