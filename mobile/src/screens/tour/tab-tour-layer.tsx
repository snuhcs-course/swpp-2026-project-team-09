/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useEffectEvent, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { Overlay } from '@/design-system';
import { type Anchors, type Rect, useAnchors } from '@/features/tour/anchors';
import type { AnchorName } from '@/features/tour/script';
import { type ScrollRoom, scrollToShow, TAB_TOURS } from '@/features/tour/tab-tours';
import { type TabTourRun, type TabTours, useTabTours } from '@/features/tour/use-tab-tours';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Bubble, SkipAlone } from './bubble';
import { ExampleMark } from './example-and-label';
import { usePlaced } from './placed';
import { Spotlight } from './spotlight';
import { bubbleTop } from './tour-layer';

// A tab's own tour (P09 tickets 09 and 11) over its tab in Practice (ADR 0016): "예시 화면" from its first frame to its
// last, the dim with its hole, and the guide's bubble with 다음 and 건너뛰기. What is lit is an example, so a press of
// it opens nothing: it ends the tour, as 건너뛰기 and Android's back button do, and the User's own tab comes back.

// The room of a screen that scrolls, as 내 정보's, in which the lit thing stands whole: under the screen's title, and
// above the tab bar.
const TOP_ROOM = 120;
const FOOT_ROOM = 120;

// How long the tab draws its examples before its first step looks for its thing, and how long a step waits for its
// thing before its bubble shows alone: the time a tab's tour waited before it started, until ticket 11.
const DRAW_MS = 300;
const THING_WAIT_MS = 1200;

function roomOf(layer: Rect): ScrollRoom {
  return { top: TOP_ROOM, bottom: layer.height - FOOT_ROOM };
}

function keyOf(run: TabTourRun): string {
  return `${run.tab}-${String(run.at)}`;
}

// Android's back button ends the tour as 건너뛰기 does.
function useBackEnds(tours: TabTours | null): void {
  const back = useEffectEvent((): boolean => {
    tours?.end();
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

// Whether the tab has had the time to draw since the tour started.
function useDrawn(): boolean {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDrawn(true);
    }, DRAW_MS);
    return (): void => {
      clearTimeout(timer);
    };
  }, []);
  return drawn;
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
  const drawn = useDrawn();
  const steps = TAB_TOURS[run.tab];
  const step = steps[run.at];
  const { placed, waiting } = usePlaced(
    step === undefined || !drawn ? null : { key: keyOf(run), anchor: step.anchor, item: run.at },
    anchors,
    layer,
    THING_WAIT_MS,
  );
  const hole = placed === null || waiting ? null : placed.hole;
  useScrollsIn(anchors, step === undefined || waiting ? null : step.anchor, hole, layer);
  const shown = placed === null ? undefined : steps[placed.item];
  return (
    <>
      <Spotlight hole={hole} press={null} reduceMotion={reduceMotion} size={layer} step={run.at} />
      {hole === null ? null : (
        <Pressable
          accessible={false}
          onPress={tours.end}
          style={[styles.lit, { left: hole.x, top: hole.y, width: hole.width, height: hole.height }]}
          testID="tab-tour-lit"
        />
      )}
      {placed !== null && shown !== undefined ? (
        <Bubble
          count={steps.length}
          index={placed.item}
          line={shown.says}
          onHeight={setBubbleHeight}
          onNext={tours.next}
          onSkip={tours.end}
          reduceMotion={reduceMotion}
          top={bubbleTop(placed.hole, bubbleHeight, layer.height > 0 ? layer : { ...layer, height: 10000 })}
          visible={!waiting}
        />
      ) : null}
      <SkipAlone away={placed === null || shown === undefined || waiting} onSkip={tours.end} />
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
  useBackEnds(tours);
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
        <ExampleMark shown />
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  lit: { position: 'absolute' },
});
