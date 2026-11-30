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
 ******************************************************************************/

import { router, useLocalSearchParams } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import {
  ChipRow,
  color,
  EmptyState,
  ErrorState,
  FullScreenPanel,
  ListRow,
  LoadingState,
  QuestRound,
  questTone,
  SectionHeader,
  space,
  text,
} from '@/design-system';
import type { QuestRowView } from '@/features/quests/adapter';
import { toQuestGroups } from '@/features/quests/quest-groups';
import { useQuestRows } from '@/features/quests/use-quest-rows';
import { useCoverMap } from '@/screens/main/map-cover';
import { rowPressOf } from '@/screens/main/quest-list-rows';
import { now } from '@/clock';

type Filter = 'all' | 'class' | 'party';

// A booking party whose room request is out says the request in its line instead of its place, its time within it
// and no day word, since its row sits under its day's heading (P10 ticket 13, #662's pictures).
function QuestRow({ row, onPress }: { row: QuestRowView; onPress: () => void }): ReactElement {
  const request = row.reopens === true;
  const line = request ? (row.requestLine ?? row.meta) : row.place;
  const time = request ? '' : row.time;
  return (
    <ListRow
      kicker={{ words: row.label, color: questTone[row.tone].kicker }}
      label={[row.label, row.title, line, time].filter((part) => part !== '').join(' · ')}
      large
      leading={<QuestRound tone={row.tone} />}
      lines={line === '' ? [] : [line]}
      onPress={onPress}
      title={row.title}
      trailing={time === '' ? null : <Text style={styles.time}>{time}</Text>}
    />
  );
}

// What a press on a row does (`rowPressOf`), each by the main screen's address, closing this screen: a class's row
// brings the map to the class's place (`/main?quest=…`), as its row on the map does; a booking party's row whose room
// request is out opens that answer again (`/main?card=party:…`, P10 ticket 13); any other row opens the Quest's scene
// on the map (`/main?scene=…`), as its row on the map does.
function press(row: QuestRowView): void {
  const params = { class: { quest: row.id }, reopen: { card: `party:${row.id}` }, scene: { scene: row.id } };
  router.dismissTo({ pathname: '/main', params: params[rowPressOf(row)] });
}

interface GroupsProps {
  rows: readonly QuestRowView[];
  onPress: (row: QuestRowView) => void;
}

function Groups({ rows, onPress }: GroupsProps): ReactElement {
  if (rows.length === 0) {
    return <EmptyState words="퀘스트가 없어요" />;
  }
  return (
    <View style={styles.groups}>
      {toQuestGroups(rows, now()).map((group) => (
        <View key={group.title}>
          <SectionHeader>{group.title}</SectionHeader>
          {group.rows.map((row) => (
            <QuestRow
              key={row.id}
              onPress={() => {
                onPress(row);
              }}
              row={row}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

// The User's Quests on the whole screen, the `MainQuests` frame, on glass over the map when opened from it (A04 ticket 08): every Quest that has not ended, by the day it starts, with chips that filter classes and Parties. A Quest taken alone
// is under 전체 only.
export function QuestsScreen(): ReactElement {
  const { data, isPending, refetch } = useQuestRows();
  const [filter, setFilter] = useState<Filter>('all');
  // Opened from the map's Quest list (`?over=map`), it lies on glass over the map; from 내 정보's 내 퀘스트 it is white,
  // since 내 정보 would show through.
  const overMap = useLocalSearchParams<{ over?: string }>().over === 'map';
  useCoverMap(overMap);
  const quests = data?.filter(({ ended }) => !ended);
  const classes = quests?.filter(({ kind }) => kind === 'class') ?? [];
  const parties = quests?.filter(({ kind }) => kind === 'party') ?? [];
  const shown = { all: quests ?? [], class: classes, party: parties }[filter];
  return (
    <FullScreenPanel
      count={quests === undefined ? undefined : quests.length}
      glass={overMap}
      leave={{ kind: 'close', onPress: router.back }}
      title="퀘스트"
      under={
        quests === undefined ? null : (
          <ChipRow
            chips={[
              { key: 'all', label: '전체', count: quests.length },
              { key: 'class', label: '강의', count: classes.length },
              { key: 'party', label: '파티', count: parties.length },
            ]}
            onSelect={setFilter}
            selected={filter}
          />
        )
      }
    >
      {quests === undefined ? null : <Groups onPress={press} rows={shown} />}
      {quests === undefined && isPending ? <LoadingState /> : null}
      {quests === undefined && !isPending ? <ErrorState onRetry={refetch} /> : null}
    </FullScreenPanel>
  );
}

const styles = StyleSheet.create({
  groups: { paddingHorizontal: space[5], paddingBottom: space[6] },
  time: { ...text.label, color: color.ink },
});
