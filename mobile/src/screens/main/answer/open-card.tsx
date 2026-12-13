/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View, type ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Reanimated, {
  type SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { FloorFade, Glass, radius, space, SurfaceBehind } from '@/design-system';
import { type Caps, FADE, heightsOf, lowBandOf, underOf, useCaps } from './card-caps';
import { type Level, type LevelHeights, LEVELS, stepsOf } from './card-levels';
import { type CardMotion, useCardMotion } from './card-motion';
import { CONTENT_TOP, type FrameCardProps, LOWERED, OPEN_EDGE } from './frame-card-parts';
import { CardTop, cardTopHeight } from './card-header';
import { useLayerScroll, useTopOnHold, useTopWhen } from './held-height';
import { PastHint } from './raise-handle';
import { SheetHint, useSheetHint } from './sheet-hint';
import { useFollowPull } from './sheet-link';
import { LowBand } from './low-band';
import { useSteadyState } from './steady';

// The frame's sheet, attached to the bottom of the screen (P04 tickets 52, 57, and 61): one surface whose content is
// laid out once. Its header stays at the top while the content scrolls under it; the footer, the input and the main
// button, stands fixed over its bottom, and the content passes under it with a soft fade. Low has one top edge for every
// answer; middle covers about 60% of the screen; high stands just under the time card (`useCaps`). At
// every step the content scrolls as far as lets its end come clear of the fade, and keeps its place when the card
// changes step. It moves as a sheet (`useCardMotion`). Only the low card tells its height, once settled, so that the
// camera fits the answer to it alone. The fade is the footer floor's (P06-187), to the glass over the map.

interface ScrollingProps {
  props: FrameCardProps;
  room: number | null;
  padTop: number;
  // Room under the content, so that it scrolls as far as the low card needs.
  padBottom: number;
  // It has more than shows at the card's step.
  scrolls: boolean;
  scroll: ReturnType<typeof useAnimatedRef<Reanimated.ScrollView>>;
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  onNatural: (height: number) => void;
}

// The part that scrolls under the card's header, laid out once at `room`, its parts measured as they are laid out.
function Scrolling(p: ScrollingProps): ReactElement {
  const { props, room, padTop, padBottom, scrolls, scroll, onScroll, onNatural } = p;
  useTopOnHold(props.hold === true, scroll);
  useTopWhen(props.atTop === true, scroll);
  return (
    // The card's drag scrolls it (`useCardMotion`): it takes no touch of its own.
    <Reanimated.ScrollView
      contentContainerStyle={[styles.content, { paddingTop: padTop, paddingBottom: padBottom }]}
      keyboardShouldPersistTaps="handled"
      onScroll={onScroll}
      overScrollMode="never"
      ref={scroll}
      scrollEventThrottle={16}
      scrollEnabled={false}
      showsVerticalScrollIndicator={scrolls}
      style={room === null ? undefined : { height: room }}
      testID={`${props.testID}-content`}
    >
      <View
        onLayout={({ nativeEvent }: LayoutChangeEvent) => {
          const height = nativeEvent.layout.height + padTop;
          onNatural(height);
        }}
        style={styles.parts}
        testID={`${props.testID}-parts`}
      >
        {props.children}
      </View>
    </Reanimated.ScrollView>
  );
}

interface OpenCardState {
  setAbove: (above: number) => void;
  setNatural: (natural: number) => void;
  padTop: number;
  room: number | null;
  steps: readonly Level[];
  heights: LevelHeights | null;
  motion: CardMotion;
  scroll: ReturnType<typeof useAnimatedRef<Reanimated.ScrollView>>;
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  scrolls: boolean;
  padBottom: number;
  // A hairline parts the header from a content that shows something.
  ruled: boolean;
  // The low card's whole height, which the hints stand over.
  lowHeight: number;
  hint: ReturnType<typeof useSheetHint>;
  onLayout: (event: LayoutChangeEvent) => void;
  band: number;
}

// The sheet's measures: its header's and its content's heights, the caps, and the steps they make.
function useMeasures(props: FrameCardProps): {
  padTop: number;
  above: number;
  setAbove: (above: number) => void;
  natural: number | null;
  setNatural: (natural: number) => void;
  caps: Caps | null;
  heights: LevelHeights | null;
  steps: readonly Level[];
} {
  const topped = props.raising !== undefined || props.onClose !== undefined;
  const padTop = topped ? space[3] : CONTENT_TOP;
  // Measured from layouts, they move the sheet only by half a point or more (`steady.ts`). The header starts at the
  // height it is laid out at: counted 0 until measured, the sheet's place and its layout moved by its height in one
  // render, they reached the screen a frame apart, and the sheet stood that far off its place (P06 ticket 134).
  const [header, setAbove] = useSteadyState(topped ? cardTopHeight(props) : 0);
  const above = header ?? 0;
  const [natural, setNatural] = useSteadyState(null);
  const caps = useCaps(props, above, padTop);
  const heights =
    caps === null ? null : heightsOf(caps, natural, { padTop, under: underOf(props), capHigh: props.capHigh });
  // Before the stage is laid out every step is offered; laid out, those of different heights.
  const steps = heights === null ? LEVELS : stepsOf(heights);
  return { padTop, above, setAbove, natural, setNatural, caps, heights, steps };
}

// The content's scroll view, how far it is scrolled, and its whole height with the fade's room under it, by which it
// scrolls at each step as far as it has more than shows there. It keeps its place when the card changes step; a new
// question starts it at its top (`useTopOnHold`).
function useContentScroll(
  {
    caps,
    heights,
    natural,
    under,
  }: Pick<ReturnType<typeof useMeasures>, 'caps' | 'heights' | 'natural'> & {
    under: number;
  },
  level: Level,
): Pick<OpenCardState, 'scroll' | 'onScroll' | 'scrolls' | 'padBottom'> & {
  scrollY: SharedValue<number>;
  whole: number;
} {
  const scroll = useAnimatedRef<Reanimated.ScrollView>();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const whole = natural === null ? 0 : natural + under;
  const scrolls = heights !== null && whole > heights[level] + 1;
  // The scroll view is laid out at `room`, high's or more: under the content it needs as much room as the low card
  // shows less, so that the content scrolls its end clear of the fade there too, and of the band over the footer at low
  // (PR 553's review).
  const padBottom = caps === null || heights === null ? 0 : caps.room - heights.low + Math.max(FADE, caps.band);
  return { scroll, scrollY, onScroll, scrolls, whole, padBottom };
}

// Before the stage is laid out the card has no steps: it is as tall as its content, and tells that. The callback stays
// the same from render to render, so that the moved view's props never change (`OpenCard`).
function useLaidHeight(
  unstepped: boolean,
  setLaid: (height: number) => void,
  onHeight: (height: number) => void,
): (event: LayoutChangeEvent) => void {
  const now = useRef({ unstepped, onHeight });
  useEffect(() => {
    now.current = { unstepped, onHeight };
  }, [unstepped, onHeight]);
  return useCallback(
    ({ nativeEvent }: LayoutChangeEvent): void => {
      if (now.current.unstepped) {
        setLaid(nativeEvent.layout.height);
        now.current.onHeight(nativeEvent.layout.height);
      }
    },
    [setLaid],
  );
}

// The card's measures, steps, and motion.
function useOpenCard(props: FrameCardProps): OpenCardState {
  const { barRoom, onHeight, raising } = props;
  const level = raising?.level ?? 'low';
  const measures = useMeasures(props);
  const { padTop, above, setAbove, setNatural, caps, heights, steps } = measures;
  const band = lowBandOf(caps, heights, { padTop, natural: measures.natural, lowEnd: null });
  // Before the stage is laid out: the card's height as laid out, which a drag down measures against.
  const [laid, setLaid] = useState(0);
  const extra = above + barRoom;
  const { scroll, scrollY, onScroll, scrolls, whole, padBottom } = useContentScroll(
    { ...measures, under: Math.max(underOf(props), band) },
    level,
  );
  // The hint waits until the stage and the content are laid out, so that it shows only over a card with more to show.
  const hint = useSheetHint(raising !== undefined && level === 'low' && measures.natural !== null && scrolls);
  const room = caps?.room ?? null;
  const motion = useCardMotion({
    raising: raising ?? LOWERED,
    heights,
    room,
    extra,
    header: above,
    laid,
    scroll,
    scrollY,
    whole,
    onHeight,
  });
  useFollowPull(motion.offset, level, { heights, room });
  const held = useLayerScroll(props.layer ?? null, props.layerOf ?? null, scroll, scrollY, measures.natural);
  const onLayout = useLaidHeight(caps === null && level === 'low', setLaid, onHeight);
  return {
    setAbove,
    setNatural,
    padTop,
    room,
    steps,
    heights,
    motion,
    scroll,
    onScroll,
    scrolls,
    padBottom: padBottom + held,
    ruled: props.children !== null && (heights === null || heights.high > 0),
    hint,
    lowHeight: heights === null ? laid : extra + heights.low,
    onLayout,
    band,
  };
}

// The card's place on the UI thread. After each commit of React's it is laid again (`laid`, a count that adds
// nothing): a commit could lay the place the card had when it mounted, which Reanimated keeps for the view, and the card
// then stood there, under the footer, until it next moved (a fresh start's first answer, about one in three on the
// emulator).
function useMovedStyle(
  offset: SharedValue<number>,
  drop: SharedValue<number>,
): ReturnType<typeof useAnimatedStyle<ViewStyle>> {
  const laid = useSharedValue(0);
  useLayoutEffect(() => {
    laid.value += 1;
  });
  return useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateY: offset.value + drop.value + Math.min(0, laid.value) }],
  }));
}

// The floor's fade over the footer's room, to the glass, as the card stands over the map.
function CardFade({ bottom, testID }: { bottom: number; testID: string }): ReactElement {
  return (
    <SurfaceBehind value="map">
      <FloorFade style={[styles.fade, { bottom }]} testID={testID} />
    </SurfaceBehind>
  );
}

// The sheet, moved by `useCardMotion`, and the floor over the footer's room at the screen's bottom, which the card's
// lower part passes under with a soft fade, so that nothing of the content shows around the input and the main button.
export function OpenCard(props: FrameCardProps): ReactElement {
  const { barRoom, testID, children } = props;
  const card = useOpenCard(props);
  const { room, motion } = card;
  const { drop, offset } = motion;
  const moved = useMovedStyle(offset, drop);
  // What React holds for the view is where it rests, after the animated style, so that a commit of React's lays the
  // right place again (`useRun`); the UI thread moves it from there.
  const rested = useMemo(() => ({ transform: [{ translateY: motion.rest }] }), [motion.rest]);
  return (
    <>
      <GestureDetector gesture={motion.pan}>
        {/* The moved view's own props change only with where it rests; the rest stands on the view inside it. */}
        <Reanimated.View
          onLayout={card.onLayout}
          // The first touch of the card takes the first-time hint away.
          onTouchStart={card.hint.leave}
          style={[styles.card, moved, rested]}
          testID={testID}
        >
          <Glass level="panel" style={[styles.glass, { paddingBottom: barRoom }]}>
            {props.raising !== undefined || props.onClose !== undefined ? (
              <CardTop onHeight={card.setAbove} props={props} ruled={card.ruled} steps={card.steps} />
            ) : null}
            {children === null ? null : (
              <Scrolling
                onNatural={card.setNatural}
                onScroll={card.onScroll}
                padBottom={card.padBottom}
                padTop={card.padTop}
                props={props}
                room={room}
                scroll={card.scroll}
                scrolls={card.scrolls}
              />
            )}
          </Glass>
        </Reanimated.View>
      </GestureDetector>
      {room === null ? null : (
        <>
          <CardFade bottom={barRoom} testID={`${testID}-fade`} />
          <LowBand barRoom={barRoom} card={card} offset={offset} />
        </>
      )}
      {card.hint.shown ? <SheetHint bottom={card.lowHeight} /> : null}
      <PastHint barRoom={barRoom} cardHeight={card.lowHeight} drop={drop} past={motion.past} />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
  },
  // The sheet's surface is the glass panel over the map, as every card and sheet over it (P06-170, on trial).
  glass: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  content: { paddingHorizontal: OPEN_EDGE },
  parts: { gap: space[3] },
  fade: { position: 'absolute', right: 0, left: 0 },
});
