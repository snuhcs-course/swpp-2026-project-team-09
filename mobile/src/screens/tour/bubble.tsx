/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font, radius, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { GUIDE_NAME } from '@/features/tour/script';
import { GuideFace } from './guide';
import { useTween } from './tween';

// the guide's bubble (P09): the face beside it, the guide's name with 건너뛰기 across from it, the guide's line typed out a
// character at a time, the progress dots, and 다음 or the words that ask for a press of the lit thing. Where the phone
// asks for less motion the line shows whole. While the bubble is away, 건너뛰기 stands alone (`SkipAlone`).

const TYPE_MS = 22;
const MOVE_MS = 340;

// The line as far as it is typed.
function useTyped(line: string, reduceMotion: boolean): string {
  const [typed, setTyped] = useState({ line, count: reduceMotion ? line.length : 0 });
  if (typed.line !== line) {
    setTyped({ line, count: reduceMotion ? line.length : 0 });
  }
  const done = typed.count >= line.length;
  useEffect((): (() => void) | void => {
    if (done) {
      return;
    }
    const timer = setInterval(() => {
      setTyped((now) => ({ ...now, count: now.count + 1 }));
    }, TYPE_MS);
    return (): void => {
      clearInterval(timer);
    };
  }, [done, line]);
  return line.slice(0, typed.count);
}

function Dot({ state }: { state: 'now' | 'done' | 'ahead' }): ReactElement {
  return (
    <View
      style={[
        styles.dot,
        state === 'now' ? styles.dotNow : state === 'done' && styles.dotDone,
        { width: state === 'now' ? 14 : 5 },
      ]}
    />
  );
}

interface BubbleProps {
  line: string;
  // The step among all of the Tour's, from 0, and how many there are.
  index: number;
  count: number;
  // 다음, or null for a step that waits for a press of the lit thing.
  onNext: (() => void) | null;
  // 건너뛰기, on every step: the tour ends at once, with no question first.
  onSkip: () => void;
  // Where the bubble stands, from the layer's top; null puts it in the middle of the screen, for a step whose thing
  // is not on screen.
  top: number | null;
  onHeight: (height: number) => void;
  // False while the next step's thing is not on screen yet: the bubble fades and waits.
  visible: boolean;
  reduceMotion: boolean;
}

// The progress dots, and 다음 or the hint to press the lit thing.
function Foot({ index, count, onNext }: Pick<BubbleProps, 'index' | 'count' | 'onNext'>): ReactElement {
  const dots = Array.from({ length: count }, (_, at) => at);
  return (
    <View style={styles.foot}>
      <View style={styles.dots}>
        {dots.map((at) => (
          <Dot key={at} state={at === index ? 'now' : at < index ? 'done' : 'ahead'} />
        ))}
      </View>
      {onNext === null ? (
        <Text style={styles.pressHint}>밝은 곳을 눌러 봐</Text>
      ) : (
        <Pressable accessibilityRole="button" hitSlop={SLOP} onPress={onNext} style={styles.next}>
          <Text style={styles.nextWords}>다음</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Bubble({
  line,
  index,
  count,
  onNext,
  onSkip,
  top,
  onHeight,
  visible,
  reduceMotion,
}: BubbleProps): ReactElement {
  const typed = useTyped(line, reduceMotion);
  // Where it stands and how far it shows, held in its own state (`useTween`): it fades in where it first stands, and
  // moves from there.
  const [placed = 0, shown = 0] = useTween([top ?? 0, visible ? 1 : 0], {
    ms: MOVE_MS,
    reduceMotion,
    from: [top ?? 0, 0],
  });
  const look = { top: placed, opacity: shown, transform: [{ translateY: 8 * (1 - shown) }] };
  return (
    <View
      onLayout={({ nativeEvent }) => {
        onHeight(nativeEvent.layout.height);
      }}
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[styles.say, top === null ? styles.middle : look]}
      testID={top === null ? 'tour-bubble-alone' : 'tour-bubble'}
    >
      <GuideFace nod={index} reduceMotion={reduceMotion} />
      <View style={styles.bubble}>
        <View style={styles.head}>
          <Text style={styles.who}>{GUIDE_NAME}</Text>
          <Pressable accessibilityRole="button" hitSlop={SKIP_SLOP} onPress={onSkip} testID="tour-skip">
            <Text style={styles.skip}>건너뛰기</Text>
          </Pressable>
        </View>
        <Text accessibilityLabel={line} style={styles.line} testID="tour-line">
          {typed}
        </Text>
        <Foot count={count} index={index} onNext={onNext} />
      </View>
    </View>
  );
}

// How long the bubble is away before 건너뛰기 stands alone: the moment between two steps shows nothing.
const ALONE_AFTER_MS = 400;

// 건너뛰기 at the top's right while the bubble is away, as a step waits for its thing or words are typed into it: the
// dim takes every other press then, and a phone with no back button has no other way out.
export function SkipAlone({ away, onSkip }: { away: boolean; onSkip: () => void }): ReactElement | null {
  const { top } = useSafeAreaInsets();
  const [shown, setShown] = useState(false);
  useEffect((): (() => void) | void => {
    if (!away) {
      return;
    }
    const timer = setTimeout(() => {
      setShown(true);
    }, ALONE_AFTER_MS);
    return (): void => {
      clearTimeout(timer);
      setShown(false);
    };
  }, [away]);
  if (!away || !shown) {
    return null;
  }
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={SLOP}
      onPress={onSkip}
      style={[styles.alone, { top: top + space[1] }]}
      testID="tour-skip-alone"
    >
      <Text style={styles.aloneWords}>건너뛰기</Text>
    </Pressable>
  );
}

const SLOP = { top: 12, bottom: 12, left: 8, right: 8 };
// Kept off the line under it.
const SKIP_SLOP = { top: 12, bottom: 6, left: 12, right: 12 };

const styles = StyleSheet.create({
  say: {
    position: 'absolute',
    left: '5%',
    right: '5%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[2],
  },
  middle: { top: '42%' },
  bubble: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: space[3],
    paddingTop: space[2],
    paddingBottom: space[2],
    borderWidth: 2,
    borderColor: color.ink,
    borderRadius: radius.lg,
    borderBottomLeftRadius: 4,
    backgroundColor: color.tourPaper,
    boxShadow: '0 4px 0 rgba(14, 19, 48, 0.18)',
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Quiet beside 다음: small muted words with no fill.
  skip: { ...text.caption, fontFamily: font.medium, color: color.inkSubtle },
  // As Practice's mark "예시 화면" beside it.
  alone: {
    position: 'absolute',
    right: space[3],
    paddingHorizontal: space[2],
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: color.ink,
    opacity: 0.82,
  },
  aloneWords: { ...text.caption, fontFamily: font.semiBold, color: color.onPrimary },
  who: { ...text.caption, fontFamily: font.bold, color: color.snuBlue },
  // Two lines' room from the start, so that the bubble does not grow as the line is typed.
  line: { ...text.body, fontFamily: font.medium, color: color.ink, minHeight: 2 * 22 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space[1] },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  dot: { height: 5, borderRadius: 3, backgroundColor: color.border },
  dotNow: { backgroundColor: color.snuBlue },
  dotDone: { backgroundColor: color.tourGoldDeep },
  pressHint: { ...text.caption, fontFamily: font.semiBold, color: color.tourHint },
  next: {
    paddingHorizontal: space[4],
    paddingVertical: space[1] + 2,
    borderRadius: radius.sm + 2,
    backgroundColor: color.snuBlue,
  },
  nextWords: { ...text.label, fontFamily: font.semiBold, color: color.onPrimary },
});
