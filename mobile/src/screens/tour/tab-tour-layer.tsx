/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useEffectEvent, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Overlay } from '@/design-system';
import { type Anchors, type Rect, useAnchors } from '@/features/tour/anchors';
import type { AnchorName } from '@/features/tour/script';
import { type ScrollRoom, scrollToShow, stepsAhead, TAB_TOURS } from '@/features/tour/tab-tours';
import { type TabTourRun, type TabTours, useTabTours } from '@/features/tour/use-tab-tours';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Bubble, SkipAlone } from './bubble';
import { usePlaced } from './placed';
import { Spotlight } from './spotlight';
import { bubbleTop } from './tour-layer';

// A tab's own tour (P09 ticket 09) over the real screen: the dim with its hole, the guide's bubble with 다음 and 건너뛰기, and no
// Practice, so no "예시 화면". The lit thing takes its own press, which ends the tour and opens what it opens; 건너뛰기
// ends it too, and none of the tab's steps is shown by itself again.

// The room of a screen that scrolls, as 내 정보's, in which the lit thing stands whole: under the screen's title, and
// above the tab bar.
const TOP_ROOM = 120;
const FOOT_ROOM = 120;

function roomOf(layer: Rect): ScrollRoom {
  return { top: TOP_ROOM, bottom: layer.height - FOOT_ROOM };
}

function keyOf(run: TabTourRun): string {
  return `${run.tab}-${String(run.at)}`;
}

// A press inside the lit thing ends the tour; the press goes on to the thing.
function useTouchEnds(tours: TabTours | null, anchors: Anchors | null): void {
  const run = tours?.run ?? null;
  const anchor = run === null ? null : TAB_TOURS[run.tab][run.at]?.anchor;
  const ended = useEffectEvent((name: string): void => {
    if (name === anchor) {
      tours?.end();
    }
  });
  useEffect(() => anchors?.listen(ended), [anchors]);
}

// Android's back button ends the tour as 건너뛰기 does.
function useBackSkips(tours: TabTours | null): void {
  const back = useEffectEvent((): boolean => {
    tours?.skip();
    return true;
  });
  const up = (tours?.run ?? null) !== null;
  useEffect((): (() => void) | void => {
    if (!up) {
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', back);
    return (): void => {
      subscription.remove();
    };
  }, [up]);
}

// Scrolls the lit thing in once for each step, when it stands outside the screen's room, and only as far as brings
// it whole into the room (`scrollToShow`): what stands around it, as the Timetable over its buttons, stays on screen.
function useScrollsIn(anchors: Anchors | null, anchor: AnchorName | null, hole: Rect | null, layer: Rect): void {
  const scrolled = useRef<string | null>(null);
  useEffect(() => {
    if (anchors === null || anchor === null || hole === null || layer.height === 0 || scrolled.current === anchor) {
      return;
    }
    scrolled.current = anchor;
    const dy = scrollToShow(hole, roomOf(layer));
    if (dy !== 0) {
      anchors.scrollBy(anchor, dy);
    }
  }, [anchors, anchor, hole, layer.height]);
}

interface StepProps {
  tours: TabTours;
  run: TabTourRun;
  anchors: Anchors | null;
  layer: Rect;
  reduceMotion: boolean;
}

function TabStepLayer({ tours, run, anchors, layer, reduceMotion }: StepProps): ReactElement {
  const [bubbleHeight, setBubbleHeight] = useState(0);
  const steps = TAB_TOURS[run.tab];
  const step = steps[run.at];
  const key = keyOf(run);
  const { placed, waiting } = usePlaced(
    step === undefined ? null : { key, anchor: step.anchor, item: run.at },
    anchors,
    layer,
  );
  // The dots: the steps this run showed, the one lit, and those it would still show.
  const names = anchors?.names ?? new Set<AnchorName>();
  const ahead = stepsAhead(run.tab, run.at, names, tours.left).length;
  const hole = placed === null || waiting ? null : placed.hole;
  useScrollsIn(anchors, step === undefined || waiting ? null : step.anchor, hole, layer);
  const shown = placed === null ? undefined : steps[placed.item];
  return (
    <>
      <Spotlight hole={hole} press={null} reduceMotion={reduceMotion} size={layer} step={run.at} through />
      {placed !== null && shown !== undefined ? (
        <Bubble
          count={run.before + 1 + ahead}
          index={run.before}
          line={shown.says}
          onHeight={setBubbleHeight}
          onNext={() => {
            tours.next(names);
          }}
          onSkip={tours.skip}
          reduceMotion={reduceMotion}
          top={bubbleTop(placed.hole, bubbleHeight, layer.height > 0 ? layer : { ...layer, height: 10000 })}
          visible={!waiting}
        />
      ) : null}
      <SkipAlone away={placed === null || shown === undefined || waiting} onSkip={tours.skip} />
    </>
  );
}

// The running tab's tour, drawn above the screens like the Tour's layer.
export function TabTourLayer(): ReactElement | null {
  const tours = useTabTours();
  const anchors = useAnchors();
  const reduceMotion = useReduceMotion();
  const [layer, setLayer] = useState<Rect>({ x: 0, y: 0, width: 0, height: 0 });
  const root = useRef<View>(null);
  useTouchEnds(tours, anchors);
  useBackSkips(tours);
  const run = tours?.run ?? null;
  if (tours === null || run === null) {
    return null;
  }
  return (
    <Overlay above>
      <View
        collapsable={false}
        onLayout={() => {
          root.current?.measureInWindow((x, y, width, height) => {
            setLayer({ x, y, width, height });
          });
        }}
        pointerEvents="box-none"
        ref={root}
        style={StyleSheet.absoluteFill}
        testID="tab-tour"
      >
        <TabStepLayer anchors={anchors} layer={layer} reduceMotion={reduceMotion} run={run} tours={tours} />
      </View>
    </Overlay>
  );
}
