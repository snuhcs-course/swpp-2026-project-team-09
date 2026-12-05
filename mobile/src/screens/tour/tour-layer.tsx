/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useSegments } from 'expo-router';
import { type ReactElement, useEffect, useEffectEvent, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Dialog, Overlay } from '@/design-system';
import { useAskedFriendSheet } from '@/features/friends/friend-sheet-asked';
import { type Anchors, type Rect, useAnchors } from '@/features/tour/anchors';
import { type At, indexOf, stepCount } from '@/features/tour/rules';
import { CHAPTER_NAMES, SHAPE, START_WORDS } from '@/features/tour/script';
import { type Tour, useTour } from '@/features/tour/use-tour';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { BAND_HIGH, ChapterLabel, PracticeBand } from './band-and-label';
import { Bubble } from './bubble';
import { openScreen } from './openers';
import { keyOf, stepAt, targetOf, usePlaced } from './placed';
import { EndSheet, StartSheet } from './sheets';
import { Spotlight } from './spotlight';
import { TypedWords } from './typed-words';

// The Tour's layer (P09), over every screen and sheet: the start sheet, Practice's band, the lit hole and the guide's bubble
// for each step, the chapter label, and the end sheet. A step's thing is found by its anchor; while it is not on
// screen yet, as an answer on its way, the hole closes to a point and the bubble waits. One not found in time is
// left out of the light: its bubble shows in the middle with nothing lit, and the Tour goes on.

const GAP = 12;

// Where the bubble stands: under a hole in the screen's upper half, above one in its lower half, and in the middle
// for a step with nothing lit.
export function bubbleTop(hole: Rect | null, height: number, layer: Rect): number | null {
  if (hole === null) {
    return null;
  }
  const below = hole.y + hole.height / 2 < layer.height / 2;
  const top = below ? hole.y + hole.height + GAP : hole.y - GAP - height;
  return Math.max(BAND_HIGH + GAP, Math.min(top, layer.height - height - GAP));
}

// While the band is up, Android's back button asks whether to stop; on the sheets it presses their second answer.
function useBack(tour: Tour, shown: boolean, ask: () => void): void {
  const back = useEffectEvent((): boolean => {
    const { phase } = tour;
    if (phase.kind === 'offer') {
      tour.decline();
    } else if (phase.kind === 'running') {
      ask();
    } else if (phase.kind === 'ended') {
      tour.close();
    }
    return phase.kind !== 'idle';
  });
  const up = shown;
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

// The press of the lit thing: the words typed into it first, then what the thing does, then the next step.
function useLitPress(
  tour: Tour,
  anchors: Anchors | null,
  at: At | null,
): { typing: { key: string; words: string } | null; pressLit: () => void; typed: () => void } {
  const [typing, setTyping] = useState<{ key: string; words: string } | null>(null);
  const pressed = useRef<string | null>(null);
  const current = at === null ? null : stepAt(at);
  const key = at === null ? null : keyOf(at);
  const pressLit = (): void => {
    if (current?.press === undefined || key === null || pressed.current === key) {
      return;
    }
    pressed.current = key;
    const words = current.press.types;
    if (words === undefined) {
      anchors?.press(current.anchor);
      tour.next();
    } else {
      setTyping({ key, words });
    }
  };
  const typed = (): void => {
    if (typing === null || current === null) {
      return;
    }
    anchors?.press(current.anchor, typing.words);
    setTyping(null);
    tour.next();
  };
  return { typing, pressLit, typed };
}

// How long a step that opens a screen waits first: the press before it shows what it did (a ✓, a join), and the
// answer to it arrives.
const OPEN_AFTER_MS = 700;

// The screen a step opens, once as it starts.
function useOpens(at: At | null): void {
  const opens = at === null ? undefined : stepAt(at)?.opens;
  const key = at === null ? null : keyOf(at);
  useEffect((): (() => void) | void => {
    if (opens === undefined || key === null) {
      return;
    }
    const timer = setTimeout(() => {
      openScreen(opens);
    }, OPEN_AFTER_MS);
    return (): void => {
      clearTimeout(timer);
    };
  }, [opens, key]);
}

interface StepProps {
  tour: Tour;
  // Read above the layer: the overlay's host is outside the anchors' provider.
  anchors: Anchors | null;
  at: At | null;
  layer: Rect;
  reduceMotion: boolean;
}

// The running step: the dim with its hole, the words typed into the lit thing, the guide's bubble and the chapter label.
function StepLayer({ tour, anchors, at, layer, reduceMotion }: StepProps): ReactElement {
  const [bubbleHeight, setBubbleHeight] = useState(0);
  const { placed, waiting } = usePlaced(targetOf(at), anchors, layer);
  const { typing, pressLit, typed } = useLitPress(tour, anchors, at);
  useOpens(at);
  const shownStep = placed === null ? null : stepAt(placed.item);
  const current = at === null ? null : stepAt(at);
  // While the next step's thing is not on screen yet the hole closes to a point where it was (`Spotlight`).
  const hole = placed === null || waiting ? null : placed.hole;
  const press = !waiting && current?.press !== undefined && typing === null ? pressLit : null;
  const chapter = at === null ? undefined : CHAPTER_NAMES[at.chapter];
  const typedHole = placed?.hole ?? null;
  return (
    <>
      <Spotlight
        hole={hole}
        press={press}
        reduceMotion={reduceMotion}
        size={layer}
        step={placed === null ? -1 : indexOf(placed.item, SHAPE)}
      />
      {typing !== null && typedHole !== null ? (
        <TypedWords hole={typedHole} onDone={typed} reduceMotion={reduceMotion} words={typing.words} />
      ) : null}
      {placed !== null && shownStep !== null ? (
        <Bubble
          count={stepCount(SHAPE)}
          index={indexOf(placed.item, SHAPE)}
          line={shownStep.says}
          onHeight={setBubbleHeight}
          onNext={shownStep.press === undefined ? tour.next : null}
          reduceMotion={reduceMotion}
          top={bubbleTop(placed.hole, bubbleHeight, layer.height > 0 ? layer : { ...layer, height: 10000 })}
          visible={!waiting && typing === null}
        />
      ) : null}
      {chapter === undefined || at === null ? null : (
        <ChapterLabel name={`${String(at.chapter + 1)} · ${chapter}`} reduceMotion={reduceMotion} />
      )}
    </>
  );
}

// The band, the start and end sheets, and the question before 그만하기.
function TourSheets({
  tour,
  reduceMotion,
  asking,
  setAsking,
}: {
  tour: Tour;
  reduceMotion: boolean;
  asking: boolean;
  setAsking: (asking: boolean) => void;
}): ReactElement {
  const { phase } = tour;
  const running = phase.kind === 'running';
  return (
    <>
      <PracticeBand
        onStop={() => {
          setAsking(true);
        }}
        shown={running || phase.kind === 'ended'}
      />
      <StartSheet
        chapters={CHAPTER_NAMES}
        onSkip={tour.decline}
        onStart={tour.accept}
        open={phase.kind === 'offer'}
        reduceMotion={reduceMotion}
        resumes={phase.kind === 'offer' && phase.resumed ? (CHAPTER_NAMES[phase.at.chapter] ?? null) : null}
        words={START_WORDS}
      />
      <EndSheet onClose={tour.close} open={phase.kind === 'ended'} reduceMotion={reduceMotion} />
      <Dialog
        body="연습한 건 다 지워져요."
        cancelLabel="계속하기"
        confirmLabel="그만하기"
        onCancel={() => {
          setAsking(false);
        }}
        onConfirm={() => {
          setAsking(false);
          tour.stop();
        }}
        title="둘러보기를 그만할까요?"
        visible={asking && running}
      />
    </>
  );
}

// The Tour's layer, drawn above every other overlay of the app.
export function TourLayer(): ReactElement | null {
  const tour = useTour();
  const anchors = useAnchors();
  const reduceMotion = useReduceMotion();
  const [asking, setAsking] = useState(false);
  const [layer, setLayer] = useState<Rect>({ x: 0, y: 0, width: 0, height: 0 });
  const root = useRef<View>(null);
  const { phase } = tour;
  // The start and resume sheets wait while a screen outside the tabs is in front, such as an invitation's, which the
  // Tour's move to the map would drop, and while a new Friend's sheet is open, which Practice's remount would close.
  const segments: readonly string[] = useSegments();
  const friendSheet = useAskedFriendSheet();
  const waits = segments[1] !== '(tabs)' || friendSheet !== null;
  const shown = phase.kind !== 'idle' && (phase.kind !== 'offer' || !waits);
  useBack(tour, shown, () => {
    setAsking(true);
  });
  if (!shown) {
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
        testID="tour"
      >
        {phase.kind === 'running' ? (
          <StepLayer anchors={anchors} at={phase.at} layer={layer} reduceMotion={reduceMotion} tour={tour} />
        ) : null}
        <TourSheets asking={asking} reduceMotion={reduceMotion} setAsking={setAsking} tour={tour} />
      </View>
    </Overlay>
  );
}
