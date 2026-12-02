/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { onAskLevels } from '@/api/plan-asks';
import type { AskLevel } from '@/api/plan-quest-types';
import type { FriendLevel } from '@/api/types';
import {
  BottomSheet,
  color,
  FloorButtons,
  FooterFloor,
  Icon,
  radius,
  SheetTitle,
  size,
  space,
  text,
  useToast,
} from '@/design-system';
import { useFriendChanges } from '@/features/friends/use-friend-changes';
import { LevelTrack } from './level-track';
import { NOT_CHANGED } from './use-levels';

// What a Friend at each level sees of the User, as the question and its toast say it.
const SEEN: Record<FriendLevel, string> = {
  timetable: '시간표만',
  building: '지금 있는 건물까지',
  exact: '정확한 위치까지',
};

// The same, as short as a name's cell holds.
const SEEN_SHORT: Record<FriendLevel, string> = { timetable: '시간표만', building: '건물까지', exact: '정확한 위치' };

// A Plan has at most seven Friends.
const HOW_MANY = ['', '', '둘', '셋', '넷', '다섯', '여섯', '일곱'];

const REMOVE_ICON = 14;
const REMOVE_REACH = (size.touchMin - REMOVE_ICON - 4) / 2;

// Two to a row, so that every cell has one width.
function pairs(asks: readonly AskLevel[]): [AskLevel, ...AskLevel[]][] {
  return asks.flatMap((ask, index) => {
    const pair: [AskLevel, ...AskLevel[]] = [ask, ...asks.slice(index + 1, index + 2)];
    return index % 2 === 0 ? [pair] : [];
  });
}

const names = (asks: readonly AskLevel[]): string => asks.map(({ name }) => name).join(', ');

// "지금은 둘에게 시간표만 보여요.", or, when the levels differ, "지금은 민수에게 시간표만, 지은에게 정확한 위치까지 보여요."
function nowLine(asks: readonly AskLevel[]): string {
  const [first, ...rest] = asks;
  if (first === undefined) {
    return '';
  }
  if (rest.some(({ level }) => level !== first.level)) {
    return `지금은 ${asks.map(({ name, level }) => `${name}에게 ${SEEN[level]}`).join(', ')} 보여요.`;
  }
  const whom = rest.length > 0 ? `${HOW_MANY[asks.length] ?? '모두'}에게 ` : '';
  return `지금은 ${whom}${SEEN[first.level]} 보여요.`;
}

interface Asking {
  // The Friends the reply named, whom the question is recorded for.
  named: readonly AskLevel[];
  // Those whose cells are left, whom a chosen level is set for.
  left: readonly AskLevel[];
  open: boolean;
}

// A Friend left in the question: the name, what they see now, and an × that leaves them as they are.
function NameCell({ ask: { name, level }, onRemove }: { ask: AskLevel; onRemove: () => void }): ReactElement {
  return (
    <View style={styles.cell}>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <Text numberOfLines={1} style={styles.seen}>
        {SEEN_SHORT[level]}
      </Text>
      <Pressable
        accessibilityLabel={`${name} 삭제`}
        accessibilityRole="button"
        hitSlop={REMOVE_REACH}
        onPress={onRemove}
        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
      >
        <Icon color={color.inkMuted} name="x" size={REMOVE_ICON} />
      </Pressable>
    </View>
  );
}

interface SheetProps {
  asking: Asking;
  onRemove: (userId: string) => void;
  // A level chosen, or null for a skip.
  onFinish: (level: FriendLevel | null) => void;
}

// The question in the design's words: a removable cell for each name, and the three levels as cells of one width with
// the current one chosen when every Friend left is at it.
function PlanLevelsSheet({ asking: { named, left, open }, onRemove, onFinish }: SheetProps): ReactElement {
  const skip = (): void => {
    onFinish(null);
  };
  const [first] = left;
  const chosen = left.every(({ level }) => level === first?.level) ? (first?.level ?? null) : null;
  return (
    <BottomSheet
      head={
        <View style={styles.head}>
          <Text style={styles.kicker}>처음 초대한 친구예요</Text>
          <SheetTitle>{`${names(left)}에게 평소에 어디까지 보일까요?`}</SheetTitle>
        </View>
      }
      label="친구에게 보일 위치"
      onClose={skip}
      open={open}
    >
      <View style={styles.body}>
        <Text style={styles.words}>{`${nowLine(left)}${named.length > 1 ? ' 뺀 친구는 그대로 둬요.' : ''}`}</Text>
        <View style={styles.cells}>
          {pairs(left).map((pair) => (
            <View key={pair[0].userId} style={styles.pair}>
              {pair.map((ask) => (
                <NameCell
                  ask={ask}
                  key={ask.userId}
                  onRemove={() => {
                    onRemove(ask.userId);
                  }}
                />
              ))}
              {pair.length === 1 ? <View style={styles.spacer} /> : null}
            </View>
          ))}
        </View>
        <LevelTrack label="평소에 보일 위치" level={chosen} onChoose={onFinish} />
      </View>
      <FooterFloor more={false}>
        <FloorButtons main={{ label: '넘기기', onPress: skip }} />
        <Text style={styles.footer}>넘기면 지금처럼 둬요. 친구에게 알림은 가지 않아요</Text>
      </FooterFloor>
    </BottomSheet>
  );
}

// After a Plan of the User's became a Quest, asks once how much the Friends it names usually see, whatever screen made
// the Quest: the client tells it what the reply of POST /plans names. A removed Friend stays as they are, and an answer
// and a skip are both recorded. It lives in the overlay host, beside the push sheet.
export function PlanLevelsQuestion(): ReactElement | null {
  const changes = useFriendChanges();
  const showToast = useToast();
  const [asking, setAsking] = useState<Asking | null>(null);
  useEffect(
    () =>
      onAskLevels((named) => {
        setAsking({ named, left: named, open: true });
      }),
    [],
  );
  if (asking === null) {
    return null;
  }
  const finish = (level: FriendLevel | null): void => {
    setAsking({ ...asking, open: false });
    void changes
      .recordAsked(
        asking.named.map(({ userId }) => userId),
        'plan',
      )
      .catch(() => null);
    if (level === null) {
      return;
    }
    const { left } = asking;
    const changing = left.filter((ask) => ask.level !== level).map(({ userId }) => changes.setLevel(userId, level));
    void Promise.all(changing).then(
      () => {
        showToast(`${names(left)}에게 ${SEEN[level]} 보여요`, { icon: 'success' });
      },
      () => {
        showToast(NOT_CHANGED, { icon: 'failure' });
      },
    );
  };
  const remove = (userId: string): void => {
    const left = asking.left.filter((ask) => ask.userId !== userId);
    if (left.length === 0) {
      finish(null);
    } else {
      setAsking({ ...asking, left });
    }
  };
  return <PlanLevelsSheet asking={asking} onFinish={finish} onRemove={remove} />;
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  body: { gap: space[3], paddingHorizontal: space[5] },
  kicker: { ...text.caption, color: color.snuBlue },
  words: { ...text.body, color: color.inkMuted },
  cells: { gap: space[2] },
  pair: { flexDirection: 'row', gap: space[2] },
  spacer: { flex: 1 },
  cell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: size.touchMin,
    paddingLeft: space[3],
    paddingRight: space[2],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  name: { ...text.label, flex: 1, color: color.ink },
  seen: { ...text.caption, color: color.inkMuted },
  remove: { padding: 2, borderRadius: radius.full },
  pressed: { opacity: 0.6 },
  footer: { ...text.caption, color: color.inkMuted, textAlign: 'center' },
});
