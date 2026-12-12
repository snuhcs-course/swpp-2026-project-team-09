/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { eventRecruitingQuery } from '@/api/queries';
import type { Quest } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import { now } from '@/clock';
import {
  Badge,
  BottomSheet,
  color,
  EmptyState,
  ErrorState,
  FloorButtons,
  FooterFloor,
  font,
  Icon,
  LoadingState,
  type MoreBelowProps,
  SheetScroll,
  SheetTitle,
  space,
  text,
  useMoreBelow,
} from '@/design-system';
import { recruitingCounts, type RecruitRowView, toRecruitRows } from '@/features/events/adapter';
import { noteSheet, useOpened } from '@/telemetry';

interface RecruitingSheetProps {
  event: { id: string; title: string } | null;
  quests: readonly Quest[];
  onClose: () => void;
  onRow: (row: RecruitRowView) => void;
  onRecruit: (eventId: string) => void;
}

function RowBadge({ badge }: { badge: RecruitRowView['badge'] }): ReactElement {
  return (
    <Badge icon={false} tone={badge.kind === 'leader' ? 'neutral' : 'friend'}>
      {badge.label}
    </Badge>
  );
}

function Row({ row, onPress }: { row: RecruitRowView; onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.line} testID="recruit-row-line">
        <View style={styles.rowBody}>
          <View style={styles.rowTop}>
            <RowBadge badge={row.badge} />
            <Text style={styles.fill}>{row.fill}</Text>
            {/* The 파티 form's own words for the Approval policy (the alpha test of 2026-11-30). */}
            {row.approval ? <Badge tone="neutral">승인 후 참여</Badge> : null}
          </View>
          <Text numberOfLines={1} style={styles.rowTitle}>
            {row.title}
          </Text>
          {row.meta === '' ? null : <Text style={styles.meta}>{row.meta}</Text>}
        </View>
        <Icon color={color.inkFaint} name="chevronRight" size={20} />
      </View>
    </Pressable>
  );
}

// The sheet's head: the event's name, then "모집 중인 파티 n", the 파티 the User could enter, as the event's row counts
// them (the User's own and the full ones are rows too); the count waits for the list.
function RecruitHead({ event }: { event: { id: string; title: string } }): ReactElement {
  const recruiting = useQuery(eventRecruitingQuery(event.id));
  const count = recruiting.data === undefined ? null : (recruitingCounts(recruiting.data).get(event.id) ?? 0);
  return (
    <View style={styles.head}>
      <Text style={styles.event}>{event.title}</Text>
      <SheetTitle>{count === null ? '모집 중인 파티' : `모집 중인 파티 ${String(count)}`}</SheetTitle>
    </View>
  );
}

function Rows({
  event,
  quests,
  onRow,
  scrollProps,
}: Omit<RecruitingSheetProps, 'onClose' | 'onRecruit' | 'event'> & {
  event: { id: string; title: string };
  scrollProps: MoreBelowProps;
}): ReactElement {
  const recruiting = useQuery(eventRecruitingQuery(event.id));
  if (recruiting.isPending) {
    return (
      <View style={styles.side}>
        <LoadingState />
      </View>
    );
  }
  if (recruiting.isError) {
    return (
      <View style={styles.side}>
        <ErrorState onRetry={() => void recruiting.refetch()} />
      </View>
    );
  }
  const rows = toRecruitRows(event.id, quests, recruiting.data, myUserId(), now());
  return (
    <>
      {rows.length === 0 ? (
        <View style={styles.side}>
          <EmptyState words="아직 모집 중인 파티가 없어요" />
        </View>
      ) : (
        <SheetScroll {...scrollProps} style={styles.list}>
          {rows.map((row) => (
            <Row
              key={row.questId}
              onPress={() => {
                onRow(row);
              }}
              row={row}
            />
          ))}
        </SheetScroll>
      )}
    </>
  );
}

function Body({
  event,
  quests,
  onRow,
  onRecruit,
}: Omit<RecruitingSheetProps, 'onClose' | 'event'> & { event: { id: string; title: string } }): ReactElement {
  const floor = useMoreBelow();
  return (
    <View style={styles.body}>
      <Rows event={event} onRow={onRow} quests={quests} scrollProps={floor.scrollProps} />
      <FooterFloor more={floor.more}>
        <FloorButtons
          main={{
            label: '파티 모집',
            icon: 'plus',
            onPress: () => {
              onRecruit(event.id);
            },
          }}
        />
      </FooterFloor>
    </View>
  );
}

// The `Events` frame's 파티 찾기/모집: the User's own Quest for the event and the Quests gathering for it, and
// `+ 파티 모집`.
export function RecruitingSheet({ event, quests, onClose, onRow, onRecruit }: RecruitingSheetProps): ReactElement {
  useOpened(event !== null, () => {
    noteSheet('/events/recruiting-sheet');
  });
  return (
    <BottomSheet
      head={event === null ? undefined : <RecruitHead event={event} />}
      label="파티 찾기/모집"
      onClose={onClose}
      open={event !== null}
      rows
    >
      {event === null ? null : <Body event={event} onRecruit={onRecruit} onRow={onRow} quests={quests} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  // The rows run from side to side, so that a row's ground does; each keeps the sheets' 20 inside, as do the states.
  body: { flexShrink: 1 },
  side: { paddingHorizontal: space[5] },
  head: { gap: space[1] },
  event: { ...text.caption, color: color.inkMuted },
  list: { flexGrow: 0, maxHeight: 360 },
  row: { paddingHorizontal: space[5] },
  // The dividing line keeps its 20 in from each side, under the words.
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingVertical: space[3],
    borderBottomWidth: 1,
    borderBottomColor: color.border,
  },
  pressed: { backgroundColor: color.surfaceSubtle },
  rowBody: { flex: 1, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fill: { ...text.caption, fontFamily: font.semiBold, color: color.party },
  rowTitle: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 20, color: color.ink },
  meta: { ...text.caption, color: color.inkMuted },
});
