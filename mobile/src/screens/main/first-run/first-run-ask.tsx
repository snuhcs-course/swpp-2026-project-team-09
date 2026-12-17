/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import Animated from 'react-native-reanimated';
import {
  ButtonRow,
  color,
  font,
  Icon,
  type IconName,
  radius,
  type RowAction,
  space,
  text,
  tutorialTone,
  glassPanel,
} from '@/design-system';
import type { FirstRunCard } from '@/features/first-run/rules';
import { useSendInviteLink } from '@/features/friends/use-send-invite-link';
import { CARD, CARD_DROP } from '../layout';
import { useFollowsLowered } from '../lowered-away';

const LATER = '나중에';

interface FrameProps {
  step: number;
  icon: IconName;
  title: string;
  lines: readonly string[];
  // Under the lines: a line with its icon.
  more?: ReactNode;
  // 나중에, which skips the card. Without it the primary one is the card's only button.
  later?: () => void;
  primary: RowAction;
  foot: string;
  onHeight: (height: number) => void;
}

// One card of the first run at the bottom card's place, as the wireframe draws it (AmStart o1, o2): "시작하기 · n/3",
// its question, why it is asked, "나중에" beside its answer, and a line under them. The Timetable's has one button
// alone. It comes down with the lowered AI's input, as an open card does (P06 ticket 81).
function Frame({ step, icon, title, lines, more, later, primary, foot, onHeight }: FrameProps): ReactElement {
  const follows = useFollowsLowered(CARD_DROP);
  return (
    <Animated.View
      onLayout={({ nativeEvent: { layout } }) => {
        onHeight(layout.height);
      }}
      style={[styles.card, follows]}
      testID="first-run-card"
    >
      <View style={styles.head}>
        <View style={styles.round}>
          <Icon color={color.snuBlue} name={icon} size={22} />
        </View>
        <View style={styles.words}>
          <Text style={styles.step}>{`시작하기 · ${step}/3`}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {lines.map((line) => (
            <Text key={line} style={styles.line}>
              {line}
            </Text>
          ))}
        </View>
      </View>
      {more}
      {/* "초대 링크 보내기" with its icon does not fit half the card at a larger font (PR 935's review). */}
      <ButtonRow main={primary} other={later === undefined ? null : { label: LATER, onPress: later }} stackWhenLong />
      <Text style={styles.foot}>{foot}</Text>
    </Animated.View>
  );
}

interface AskProps {
  // `skipped`: 나중에, or the Timetable's 다음.
  onAnswer: (card: FirstRunCard, skipped?: boolean) => void;
  onHeight: (height: number) => void;
}

// Tells where a Timetable is put in, and passes on with 다음: the first run opens neither the classes' form nor the
// reading of a picture, which takes some twenty seconds. A User who has a Class never sees it (`rules.ts`).
function TimetableAsk({ onAnswer, onHeight }: AskProps): ReactElement {
  return (
    <Frame
      foot="내 정보 탭에서 넣을 수 있어요"
      icon="calendar"
      lines={['수업 사이의 빈 시간에 맞춰 짜요']}
      more={
        <View style={styles.note}>
          <Icon color={color.inkMuted} name="users" size={16} />
          <Text style={styles.noteWords}>친구에게는 수업 건물과 끝나는 시각만 보여요</Text>
        </View>
      }
      onHeight={onHeight}
      primary={{
        label: '다음',
        onPress: () => {
          onAnswer('timetable', true);
        },
      }}
      step={1}
      title="시간표부터 넣어 주세요"
    />
  );
}

// Answered once the User comes back from 관심사 with a topic chosen: the main screen sees it and passes on, as it does
// for the Timetable's.
function InterestsAsk({ onAnswer, onHeight }: AskProps): ReactElement {
  return (
    <Frame
      foot="고른 주제는 내 정보 → 관심사에서 언제든 바꿀 수 있어요"
      icon="bell"
      later={() => {
        onAnswer('interests', true);
      }}
      lines={['맞는 행사와 모집이 새로 뜨면 알려 드려요']}
      onHeight={onHeight}
      primary={{
        label: '관심 주제 고르기',
        onPress: () => {
          router.push('/me/interests');
        },
      }}
      step={2}
      title="무엇에 관심이 있어요?"
    />
  );
}

// Answered once the share sheet opens with the link.
function FriendAsk({ onAnswer, onHeight }: AskProps): ReactElement {
  const send = useSendInviteLink();
  return (
    <Frame
      foot="링크는 한 사람만, 만든 뒤 24시간 동안 쓸 수 있어요"
      icon="users"
      later={() => {
        onAnswer('friend', true);
      }}
      lines={['친구에게는 먼저 내가 있는 건물이 보여요']}
      onHeight={onHeight}
      primary={{
        label: '초대 링크 보내기',
        icon: 'send',
        onPress: () => {
          void send().then((sent) => {
            if (sent) {
              onAnswer('friend');
            }
          });
        },
      }}
      step={3}
      title="친구 한 명을 불러 보세요"
    />
  );
}

interface FirstRunAskProps extends AskProps {
  card: FirstRunCard;
}

// The first run's card that waits (P05 ticket 09): the Timetable, the interests, or one Friend.
export function FirstRunAsk({ card, onAnswer, onHeight }: FirstRunAskProps): ReactElement {
  if (card === 'timetable') {
    return <TimetableAsk onAnswer={onAnswer} onHeight={onHeight} />;
  }
  if (card === 'interests') {
    return <InterestsAsk onAnswer={onAnswer} onHeight={onHeight} />;
  }
  return <FriendAsk onAnswer={onAnswer} onHeight={onHeight} />;
}

const ROUND = 48;

const styles = StyleSheet.create({
  card: {
    ...glassPanel,
    position: 'absolute',
    right: CARD.side,
    bottom: CARD.bottom,
    left: CARD.side,
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ROUND,
    height: ROUND,
    borderRadius: radius.md,
    backgroundColor: color.blue50,
  },
  words: { flex: 1, gap: 2 },
  step: { ...text.caption, fontFamily: font.semiBold, color: tutorialTone.words },
  title: { ...text.title, color: color.ink },
  line: { ...text.body, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  note: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  noteWords: { ...text.body, fontSize: 14, lineHeight: 20, flexShrink: 1, color: color.inkMuted },
  foot: { ...text.caption, color: color.inkMuted },
});
