/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState, LoadingState, RISE, space, useRise } from '@/design-system';
import { useBackToClose } from '@/hooks/use-back-to-close';
import type { Room } from '../layout';
import { FrameCard } from '../answer/frame-card';
import type { Level } from '../answer/card-levels';
import { OPEN_EDGE } from '../answer/frame-card-parts';
import { ACTION_HEIGHT } from './guide-actions';
import type { GuideShown } from './guide-panel';
import { GuideItemActions, GuideItemBody, GuideItemHead, type GuideActions, useShownGuide } from './tutorial-guide';
import { ListBody, ListHead } from './tutorial-list';
import { useGuideQuest } from './use-guide-quest';
import type { TutorialFlow } from './use-tutorial-flow';

interface GuideFrameProps extends GuideActions {
  flow: TutorialFlow;
  room: Room;
}

// The guide's camera fits its places over the sheet's low step, where every scene opens (`guideFitInsets`), so its
// height goes nowhere.
const NO_HEIGHT = (): void => undefined;

// A quest and each of its steps stand over the list as a layer of the sheet's content (P06 ticket 164): each opens at
// its top, and ‹ puts the list back where it was scrolled. They shared the list's scroll: a quest opened from a list
// scrolled down opened scrolled down too (the user's phone, 2026-12-01). A spot picked in a step is not a layer: its
// facts stand under the spots the User scrolled down to (PR 951's review).
function itemLayer(flow: TutorialFlow, shown: GuideShown | null): { layer: string | null; layerOf: object | null } {
  const layerOf = flow.tutorial ?? null;
  if (shown === null) {
    return { layer: null, layerOf };
  }
  const { quest, view } = shown;
  return { layer: `${quest.key}:${view.kind ?? ''}:${String(view.step)}`, layerOf };
}

// The sheet and its buttons come up from below as the guide opens, with the app's sheet slide (P06 ticket 147); a
// change between the list and a quest moves only the sheet's step.
function Risen({ children }: { children: ReactNode }): ReactElement {
  const progress = useRise();
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] });
  return (
    <Animated.View style={[styles.frame, { transform: [{ translateY }] }]} testID="guide-rise">
      {children}
    </Animated.View>
  );
}

// Android's back button is the guide's only while the map's tab is in front (`use-back-to-close.ts`): from a quest to
// the list, from the list to the map.
function useGuideBack(flow: TutorialFlow, open: 'list' | 'guide' | null, shown: boolean): void {
  const focused = useIsFocused();
  useBackToClose(focused && open === 'list', flow.closeList);
  useBackToClose(focused && open === 'guide' && shown, flow.backToList);
}

// A quest's buttons over the sheet's bottom.
function Footer({ actions, bottom }: { actions: ReactNode; bottom: number }): ReactElement | null {
  return actions === null ? null : <View style={[styles.actions, { bottom: bottom + space[2] }]}>{actions}</View>;
}

// What the sheet shows: the list on its category, a quest's guide, or nothing.
function openOf(flow: TutorialFlow): 'list' | 'guide' | null {
  if (flow.guide !== null) {
    return 'guide';
  }
  return flow.list === null ? null : 'list';
}

// The list's quests under its category chips, or while the content is not there what it says of that.
function ListContent({ flow }: { flow: TutorialFlow }): ReactElement {
  const { tutorial, list } = flow;
  if (tutorial === undefined) {
    return flow.failed ? <ErrorState onRetry={flow.retry} /> : <LoadingState />;
  }
  return <ListBody flow={flow} list={list} tutorial={tutorial} />;
}

interface Levels {
  level: Level;
  // A level the guide sets itself, such as 길찾기's low.
  setLevel: (level: Level) => void;
  // A level the User sets by hand, a drag or a screen reader's step, kept across the item's steps.
  byHand: (level: Level) => void;
}

// The level the list opens at (the user's rule of 2026-12-01).
const LIST_LEVEL: Level = 'mid';
// The level an item and each of its steps open at, at a place or not (the user's rule of 2026-12-01, P06 ticket 145;
// ticket 120 opened a step without a place at the middle).
const SCENE_LEVEL: Level = 'low';

// The sheet's level: for each item opened, and each step of it, `SCENE_LEVEL`; the list at `LIST_LEVEL`. A level set by
// hand stays while the User moves between the steps of one item, and goes with the item.
function useLevel(item: string | null, step: string | null, opening: Level): Levels {
  const [level, setLevel] = useState<Level>(opening);
  const hand = useRef(false);
  const open = useEffectEvent((kept: boolean) => {
    if (!kept) {
      hand.current = false;
    }
    if (!hand.current) {
      setLevel(opening);
    }
  });
  useEffect(() => {
    open(false);
  }, [item]);
  useEffect(() => {
    open(true);
  }, [step]);
  return {
    level,
    setLevel,
    byHand: (chosen) => {
      hand.current = true;
      setLevel(chosen);
    },
  };
}

// What the level follows: the item open, the step shown, and the level it opens at.
function levelKeysOf(
  flow: TutorialFlow,
  open: 'list' | 'guide' | null,
  shown: GuideShown | null,
): [string | null, string | null, Level] {
  if (open !== 'guide' || shown === null) {
    return [open, null, LIST_LEVEL];
  }
  const { view } = shown;
  return [flow.guide?.key ?? null, `${view.kind ?? ''}:${String(view.step)}`, SCENE_LEVEL];
}

// The sheet's head, content and buttons: the list's, or the item's.
function partsOf(
  flow: TutorialFlow,
  shown: GuideShown | null,
  item: {
    route: GuideActions['onRoute'];
    onAsk: GuideActions['onAsk'];
    toQuests: ReturnType<typeof useGuideQuest>;
    setLowEnd: (end: number | null) => void;
  },
): { head: ReactNode; content: ReactNode; actions: ReactNode } {
  if (shown === null) {
    return { head: <ListHead />, content: <ListContent flow={flow} />, actions: null };
  }
  const { route, onAsk, toQuests, setLowEnd } = item;
  return {
    head: <GuideItemHead shown={shown} />,
    content: <GuideItemBody onLowEnd={setLowEnd} onRoute={route} shown={shown} />,
    actions: <GuideItemActions onAsk={onAsk} shown={shown} toQuests={toQuests} />,
  };
}

// The 새내기 가이드 in one shared bottom sheet (the user's choice of 2026-11-30, 가안, P06 ticket 94), nothing over the
// map's top: the answer frame's sheet (`FrameCard`), with its three steps, its drag, and a pull below low that closes
// it as ✕ does. Its head row is the list's title, or a quest's ‹, category and one-line title, with ✕; under it the
// category chips or the step tabs, then the quests or the step; a quest's buttons stand in one row over the sheet's
// bottom, as an answer's main button does, the sheet's side margin over it as over every sheet's footer (P06 ticket
// 116), with the sheet's fade over the content. The sheet keeps its three set heights (the user's 현안 유지), its high
// one stopping at a shorter content, and comes up with the app's sheet slide (P06 ticket 147). Android's back button
// goes from a quest to the list and from the list to the map.
export function GuideFrame({ flow, room, onRoute, onAsk }: GuideFrameProps): ReactElement | null {
  const open = openOf(flow);
  const shown = useShownGuide(flow);
  const [lowEnd, setLowEnd] = useState<number | null>(null);
  const toQuests = useGuideQuest();
  const { bottom } = useSafeAreaInsets();
  const { level, setLevel, byHand } = useLevel(...levelKeysOf(flow, open, shown));
  useGuideBack(flow, open, shown !== null);
  if (open === null || (open === 'guide' && shown === null)) {
    return null;
  }
  const close = open === 'list' ? flow.closeList : flow.closeGuide;
  // 길찾기 lowers the sheet, so that the way it draws shows over it (#854's review).
  const route: GuideActions['onRoute'] = (place) => {
    setLevel('low');
    onRoute(place);
  };
  const { head, content, actions } = partsOf(flow, shown, { route, onAsk, toQuests, setLowEnd });
  return (
    <View
      accessibilityLabel={open === 'list' ? '새내기 가이드' : undefined}
      style={styles.frame}
      testID="tutorial-guide"
    >
      <Risen>
        <FrameCard
          capHigh
          lowEnd={shown === null ? null : lowEnd}
          barRoom={bottom + (actions === null ? space[4] : space[2] + ACTION_HEIGHT + OPEN_EDGE)}
          chip={head}
          closeLabel="닫기"
          {...itemLayer(flow, shown)}
          onClose={close}
          onHeight={NO_HEIGHT}
          raising={{ level, setLevel: byHand, close }}
          stageHeight={room.stage?.height ?? null}
          testID="guide-card"
        >
          {content}
        </FrameCard>
        <Footer actions={actions} bottom={bottom} />
      </Risen>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  actions: { position: 'absolute', right: OPEN_EDGE, left: OPEN_EDGE },
});
