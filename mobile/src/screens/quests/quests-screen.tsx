/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Text } from '@/design-system/scaled-text';
import {
  ChipRow,
  color,
  EmptyState,
  ErrorState,
  FloorButtons,
  FullScreenPanel,
  Icon,
  LoadingState,
  SectionHeader,
  space,
  font,
} from '@/design-system';
import { type QuestRowView, UNTIMED } from '@/features/quests/adapter';
import { toQuestGroups } from '@/features/quests/quest-groups';
import { type DoneMarks, useDoneMarks } from '@/features/quests/use-quest-done';
import { useQuestRows } from '@/features/quests/use-quest-rows';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { startVisit, useVisitOrigin, type VisitOrigin } from '@/navigation/map-visit';
import { useCoverMap } from '@/screens/main/map-cover';
import { rowPressOf } from '@/screens/main/quest-list-rows';
import { now } from '@/clock';
import { QuestRow } from './quest-row';

type Filter = 'all' | 'class' | 'party' | 'alone';

const FILTER_OF = { class: 'class', party: 'party', quest: 'alone' } as const;

// What a press on a row does (`rowPressOf`), each by the main screen's address, closing this screen: a class's row
// brings the map to the class's place (`/main?quest=…`), as its row on the map does; a booking party's row whose room
// request is out opens that answer again (`/main?card=party:…`, P10 ticket 13); any other row opens the Quest's card
// on the map (`/main?quest=…`), as its row on the map does, or its room over this list where it has no place. A class
// and a card are a visit, whose pill brings this list back (P06-206).
function press(row: QuestRowView, origin: VisitOrigin | null): void {
  const pressed = rowPressOf(row);
  if (pressed === 'room') {
    router.push(`/room/${row.id}`);
    return;
  }
  const params = { class: { quest: row.id }, card: { quest: row.id }, reopen: { card: `party:${row.id}` } };
  if (pressed !== 'reopen' && origin !== null) {
    startVisit(origin);
  }
  router.dismissTo({ pathname: '/main', params: params[pressed] });
}

// A row's height closes and the rows below move up, in about 0.2 s, unless the phone asks for less motion (P06
// ticket 190).
const MOVE_MS = 200;

function Moving({ motion, children }: { motion: boolean; children: ReactNode }): ReactElement {
  return (
    <Animated.View
      entering={motion ? FadeIn.duration(MOVE_MS) : undefined}
      exiting={motion ? FadeOut.duration(MOVE_MS) : undefined}
      layout={motion ? LinearTransition.duration(MOVE_MS) : undefined}
    >
      {children}
    </Animated.View>
  );
}

// What a press on a row's circle does: a class has none; a ✓ marked by hand is the User's own and a press takes it back,
// while one ended by time does nothing (P06 ticket 190).
function circleOf(row: QuestRowView, marks: DoneMarks): (() => void) | 'fixed' | null {
  if (row.kind === 'class') {
    return null;
  }
  if (row.ended) {
    return 'fixed';
  }
  return () => {
    marks.press(row.id, row.done);
  };
}

interface RowsProps {
  rows: readonly QuestRowView[];
  marks: DoneMarks;
  motion: boolean;
}

function Rows({ rows, marks, motion }: RowsProps): ReactElement {
  const origin = useVisitOrigin();
  return (
    <>
      {rows.map((row) => (
        <Moving key={row.id} motion={motion}>
          <QuestRow
            checked={marks.shown(row.id, row.done || row.ended)}
            done={row.done || row.ended}
            onDone={circleOf(row, marks)}
            onPress={() => {
              press(row, origin());
            }}
            row={row}
          />
        </Moving>
      ))}
    </>
  );
}

// "완료 · N" under the other groups, folded until pressed (P06 ticket 190).
function DoneGroup({ rows, marks, motion }: RowsProps): ReactElement | null {
  const [open, setOpen] = useState(false);
  if (rows.length === 0) {
    return null;
  }
  const title = `완료 · ${String(rows.length)}`;
  return (
    <Moving motion={motion}>
      <Pressable
        accessibilityLabel={title}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          setOpen((was) => !was);
        }}
        style={styles.fold}
        testID="done-fold"
      >
        <Text style={styles.foldTitle}>{title}</Text>
        <Icon color={color.inkMuted} name={open ? 'chevronUp' : 'chevronDown'} size={18} />
      </Pressable>
      {open ? <Rows marks={marks} motion={motion} rows={rows} /> : null}
    </Moving>
  );
}

function Groups({ rows, done, marks, motion }: { done: readonly QuestRowView[] } & RowsProps): ReactElement {
  if (rows.length === 0 && done.length === 0) {
    return <EmptyState words="퀘스트가 없어요" />;
  }
  return (
    <View style={styles.groups}>
      {toQuestGroups(rows, now()).map((group) => (
        <Moving key={group.title} motion={motion}>
          <SectionHeader>
            {group.title === UNTIMED ? `${UNTIMED} · ${String(group.rows.length)}` : group.title}
          </SectionHeader>
          <Rows marks={marks} motion={motion} rows={group.rows} />
        </Moving>
      ))}
      <DoneGroup marks={marks} motion={motion} rows={done} />
    </View>
  );
}

const MAKE_QUEST = {
  label: '퀘스트 만들기',
  // The 파티 tab's pencil: the same act, the same form (the user, 2026-12-02).
  icon: 'pencil',
  onPress: (): void => {
    // Starts as a Quest taken alone, and comes back here once made (P06 ticket 190).
    router.push('/party-form?alone=1');
  },
} as const;

// The User's Quests on a whole white screen, the `MainQuests` frame (A04 ticket 08, P06 ticket 190): every Quest still
// ahead, by the day it starts, with chips that filter classes, Parties and Quests taken alone. A row's circle marks the
// Quest done, which folds it into 완료 at the bottom with the Quests that ended by time today (the main server lists
// those until the day ends); the counts leave them out. A class that ended leaves the list. 퀘스트 만들기 at the bottom.
export function QuestsScreen(): ReactElement {
  const { data, isPending, refetch } = useQuestRows();
  const [filter, setFilter] = useState<Filter>('all');
  const marks = useDoneMarks();
  const motion = !useReduceMotion();
  useCoverMap(true);
  const quests = data?.filter(({ ended, kind }) => !ended || kind !== 'class');
  const ahead = quests?.filter(({ done, ended }) => !done && !ended) ?? [];
  const count = (kind: Filter): number => ahead.filter((row) => FILTER_OF[row.kind] === kind).length;
  const shown = (quests ?? []).filter((row) => filter === 'all' || FILTER_OF[row.kind] === filter);
  return (
    <FullScreenPanel
      count={quests === undefined ? undefined : ahead.length}
      footer={<FloorButtons main={MAKE_QUEST} />}
      leave={{ kind: 'close', onPress: router.back }}
      title="퀘스트"
      under={
        quests === undefined ? null : (
          <ChipRow
            chips={[
              { key: 'all', label: '전체', count: ahead.length },
              { key: 'class', label: '강의', count: count('class') },
              { key: 'party', label: '파티', count: count('party') },
              { key: 'alone', label: '혼자', count: count('alone') },
            ]}
            onSelect={setFilter}
            selected={filter}
          />
        )
      }
    >
      {quests === undefined ? null : (
        <Groups
          done={shown.filter(({ done, ended }) => done || ended)}
          marks={marks}
          motion={motion}
          rows={shown.filter(({ done, ended }) => !done && !ended)}
        />
      )}
      {quests === undefined && isPending ? <LoadingState /> : null}
      {quests === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  groups: { paddingHorizontal: space[5], paddingBottom: space[6] },
  fold: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space[3],
    paddingBottom: space[1],
  },
  foldTitle: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
