/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, type ReactNode, useEffect, useState } from 'react';
import { Animated as RNAnimated, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, color, font, radius, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { RISE, useSlide } from '@/design-system/use-slide';
import { Popping, GuidePop } from './guide';

// The Tour's start and end sheets (P09): each rises from the bottom over a dimmed screen with the app's slide, with
// The guide popping in. The end has the guide cheering and confetti.

interface SheetProps {
  open: boolean;
  testID: string;
  children: ReactNode;
}

// The scrim and the sheet, which take every press: the sheet's buttons are the way on.
function TourSheet({ open, testID, children }: SheetProps): ReactElement | null {
  const { bottom } = useSafeAreaInsets();
  const { shown, progress } = useSlide(open);
  if (!shown) {
    return null;
  }
  const rise = { transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] }) }] };
  return (
    <View onStartShouldSetResponder={() => true} style={StyleSheet.absoluteFill} testID={testID}>
      <RNAnimated.View style={[styles.scrim, { opacity: progress }]} />
      <RNAnimated.View style={[styles.sheet, { paddingBottom: bottom + space[5] }, rise]}>{children}</RNAnimated.View>
    </View>
  );
}

interface StartSheetProps {
  open: boolean;
  // The chapters' names, which pop in one after another.
  chapters: readonly string[];
  words: string;
  onStart: () => void;
  onSkip: () => void;
  reduceMotion: boolean;
  // The chapter a Tour cut off goes on from, which the sheet offers to go on with; null for the Tour from its start.
  resumes: string | null;
}

// "1분만 같이 둘러볼래?" after Onboarding: "1분 둘러보기" or "건너뛰기", and the line that the app is not the university's.
// A Tour cut off is offered again from its chapter: "이어서 둘러볼래?", "이어서" or "그만두기".
export function StartSheet({
  open,
  chapters,
  words,
  onStart,
  onSkip,
  reduceMotion,
  resumes,
}: StartSheetProps): ReactElement | null {
  return (
    <TourSheet open={open} testID="tour-start">
      <GuidePop reduceMotion={reduceMotion} width={112} />
      <Text accessibilityRole="header" style={styles.title}>
        {resumes === null ? '1분만 같이 둘러볼래?' : '이어서 둘러볼래?'}
      </Text>
      <Text style={styles.words}>{resumes === null ? words : `${resumes}부터 이어서 볼 수 있어.`}</Text>
      <View style={styles.chips}>
        {chapters.map((name, at) => (
          <Popping delay={at * 80} key={name} reduceMotion={reduceMotion}>
            <View style={styles.chip}>
              <Text style={styles.chipWords}>{name}</Text>
            </View>
          </Popping>
        ))}
      </View>
      <View style={styles.buttons}>
        <Button full onPress={onStart}>
          {resumes === null ? '1분 둘러보기' : '이어서'}
        </Button>
        <Button full onPress={onSkip} variant="ghost">
          {resumes === null ? '건너뛰기' : '그만두기'}
        </Button>
      </View>
      <Text style={styles.notOfficial}>서울대학교의 공식 서비스가 아니에요</Text>
    </TourSheet>
  );
}

// "끝. 잘했어." with the guide cheering and the confetti, and "진짜로 시작하기", which ends Practice.
export function EndSheet({
  open,
  onClose,
  reduceMotion,
}: {
  open: boolean;
  onClose: () => void;
  reduceMotion: boolean;
}): ReactElement | null {
  return (
    <>
      <TourSheet open={open} testID="tour-end">
        <GuidePop cheer reduceMotion={reduceMotion} width={128} />
        <Text accessibilityRole="header" style={styles.title}>
          끝. 잘했어.
        </Text>
        <Text style={styles.words}>
          {'연습한 건 다 지워져. 이제 진짜로 써 봐.\n둘러보기는 내 정보에서 다시 볼 수 있어.'}
        </Text>
        <View style={styles.buttons}>
          <Button full onPress={onClose}>
            진짜로 시작하기
          </Button>
        </View>
      </TourSheet>
      {open && !reduceMotion ? <Confetti /> : null}
    </>
  );
}

const PIECES = 34;
const CONFETTI_COLORS = [color.tourGoldDeep, color.snuBlue, color.tourGold, color.danger, color.me];

interface Piece {
  left: number;
  duration: number;
  delay: number;
  tint: string;
}

// The pieces, scattered once for each end sheet.
function scattered(): Piece[] {
  return Array.from({ length: PIECES }, (_, at) => ({
    left: Math.random(),
    duration: 1100 + Math.random() * 1100,
    delay: Math.random() * 500,
    tint: CONFETTI_COLORS[at % CONFETTI_COLORS.length] ?? color.tourGold,
  }));
}

// Pieces of paper falling over the whole screen and turning as they fall, drawn as views: no picture and no native
// part. They take no press.
function Confetti(): ReactElement {
  const [pieces] = useState(scattered);
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((piece, at) => (
        <Falling fall={height + 24} key={at} piece={piece} width={width} />
      ))}
    </View>
  );
}

function Falling({ piece, width, fall }: { piece: Piece; width: number; fall: number }): ReactElement {
  const fallen = useSharedValue(0);
  useEffect(() => {
    fallen.value = withDelay(piece.delay, withTiming(1, { duration: piece.duration, easing: Easing.linear }));
  }, [fallen, piece]);
  const look = useAnimatedStyle(() => ({
    opacity: fallen.value === 0 ? 0 : 1 - 0.1 * fallen.value,
    transform: [{ translateY: fall * fallen.value }, { rotate: `${String(720 * fallen.value)}deg` }],
  }));
  return <Animated.View style={[styles.piece, { left: piece.left * width, backgroundColor: piece.tint }, look]} />;
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: color.scrimStrong },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: space[3],
    paddingTop: space[5],
    paddingHorizontal: space[5],
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: color.tourPaper,
  },
  title: { ...text.title, color: color.ink, textAlign: 'center' },
  words: { ...text.body, color: color.inkMuted, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] },
  chip: {
    paddingHorizontal: space[3],
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: color.border,
  },
  chipWords: { ...text.caption, fontFamily: font.medium, color: color.ink },
  buttons: { alignSelf: 'stretch', gap: space[1], marginTop: space[1] },
  notOfficial: { ...text.caption, color: color.inkSubtle },
  piece: { position: 'absolute', top: -12, width: 7, height: 11, borderRadius: 2 },
});
