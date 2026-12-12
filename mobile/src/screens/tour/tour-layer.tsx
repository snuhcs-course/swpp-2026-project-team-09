/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Opus 5.5   prompted by Jaehyun0320
 ******************************************************************************/

import { useSegments } from 'expo-router';
import { type ReactElement, type ReactNode, useEffect, useEffectEvent, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { Overlay } from '@/design-system';
import { useAskedFriendSheet } from '@/features/friends/friend-sheet-asked';
import { type Anchors, type Rect, useAnchors } from '@/features/tour/anchors';
import { type At, indexOf, practising, stepCount } from '@/features/tour/rules';
import { CHAPTER_NAMES, SHAPE, START_WORDS } from '@/features/tour/script';
import { type Tour, useTour } from '@/features/tour/use-tour';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Bubble, SkipAlone } from './bubble';
import { ChapterLabel, ExampleMark, MARK_ROOM } from './example-and-label';
import { useSharingAsk } from '../sharing-ask';
import { openScreen } from './openers';
import { keyOf, stepAt, targetOf, usePlaced } from './placed';
import { EndSheet, StartSheet } from './sheets';
import { Spotlight } from './spotlight';
import { TypedWords } from './typed-words';

// The Tour's layer (P09), over every screen and sheet: the start sheet, Practice's "예시 화면", the lit hole and the
// guide's bubble for each step, the chapter label, and the end sheet. A step's thing is found by its anchor; while it is not on
// screen yet, as an answer on its way, the hole closes to a point and the bubble waits. One not found in time is
// left out of the light: its bubble shows in the middle with nothing lit and with 다음, also on a step that waits for a
// press, and the Tour goes on.

const GAP = 12;

// Where the bubble stands: under a hole in the screen's upper half, above one in its lower half, and in the middle
// for a step with nothing lit.
export function bubbleTop(hole: Rect | null, height: number, layer: Rect): number | null {
  if (hole === null) {
    return null;
  }
  const below = hole.y + hole.height / 2 < layer.height / 2;
  const top = below ? hole.y + hole.height + GAP : hole.y - GAP - height;
  return Math.max(MARK_ROOM + GAP, Math.min(top, layer.height - height - GAP));
}

// Android's back button skips a running Tour, as 건너뛰기 does; on the sheets it presses their second answer.
function useBack(tour: Tour, shown: boolean): void {
  const back = useEffectEvent((): boolean => {
    const { phase } = tour;
    if (phase.kind === 'offer') {
      tour.decline();
    } else if (phase.kind === 'running') {
      tour.skip();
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
  // The bubble shows: its step is placed, and no words are typed into the lit thing.
  const bubbleShown = placed !== null && shownStep !== null && !waiting && typing === null;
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
          onNext={shownStep.press === undefined || placed.hole === null ? tour.next : null}
          onSkip={tour.skip}
          reduceMotion={reduceMotion}
          top={bubbleTop(placed.hole, bubbleHeight, layer.height > 0 ? layer : { ...layer, height: 10000 })}
          visible={bubbleShown}
        />
      ) : null}
      <SkipAlone away={!bubbleShown} onSkip={tour.skip} />
      {chapter === undefined || at === null ? null : (
        <ChapterLabel name={`${String(at.chapter + 1)} · ${chapter}`} reduceMotion={reduceMotion} />
      )}
    </>
  );
}

// Practice's "예시 화면", and the start and end sheets.
function TourSheets({ tour, reduceMotion }: { tour: Tour; reduceMotion: boolean }): ReactElement {
  const { phase } = tour;
  return (
    <>
      <ExampleMark shown={practising(phase)} />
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
    </>
  );
}

// Over every screen, also those iOS presents natively above the app's own views, as the Quest list on the map (a
// `transparentModal`), which would hide a layer drawn among those views. Android's screens are the app's own views, which
// the overlays are drawn over already.
function AboveScreens({ children }: { children: ReactNode }): ReactNode {
  return Platform.OS === 'ios' ? <FullWindowOverlay>{children}</FullWindowOverlay> : children;
}

// The Tour's layer, drawn above every other overlay of the app.
export function TourLayer(): ReactElement | null {
  const tour = useTour();
  const anchors = useAnchors();
  const reduceMotion = useReduceMotion();
  const [layer, setLayer] = useState<Rect>({ x: 0, y: 0, width: 0, height: 0 });
  const root = useRef<View>(null);
  const { phase } = tour;
  // The start and resume sheets wait while a screen outside the tabs is in front, such as an invitation's, which the
  // Tour's move to the map would drop, and while a new Friend's sheet is open, which Practice's remount would close.
  // They also wait behind the first-run ask to turn the Master Switch on and the system's prompt after it (P06 ticket
  // 223), so that one thing is on screen at a time.
  const segments: readonly string[] = useSegments();
  const friendSheet = useAskedFriendSheet();
  const asking = useSharingAsk().holds;
  const waits = segments[1] !== '(tabs)' || friendSheet !== null || asking;
  const shown = phase.kind !== 'idle' && (phase.kind !== 'offer' || !waits);
  useBack(tour, shown);
  if (!shown) {
    return null;
  }
  return (
    <Overlay above>
      <AboveScreens>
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
          <TourSheets reduceMotion={reduceMotion} tour={tour} />
        </View>
      </AboveScreens>
    </Overlay>
  );
}
