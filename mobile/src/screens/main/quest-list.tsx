/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router, useLocalSearchParams } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  color,
  font,
  Icon,
  kindTone,
  mapText,
  QuestRound,
  radius,
  shadow,
  space,
  text,
  textHalo,
  useToast,
} from '@/design-system';
import { placesQuery } from '@/api/queries';
import type { QuestRowView } from '@/features/quests/adapter';
import { useQuestRows } from '@/features/quests/use-quest-rows';
import { questRows, rowPressOf, type RowLook } from './quest-list-rows';
import { listRows, LISTS, listsTop, type Room } from './layout';
import { CollapseButton, RowWindow } from './list-parts';
import type { MainMap } from './use-main-map';
import type { Selection } from './use-selection';

interface QuestListProps {
  map: MainMap;
  selection: Selection;
  // The room the list has: its window is lower on a low screen.
  room: Room;
}

interface RowsProps {
  rows: readonly RowLook[];
  shown: number;
}

interface QuestRowProps {
  row: RowLook;
  // Where the row is in the list, for the rail that joins the rows' rounds: it starts at the first row's round and
  // ends at the last one's. A list of one row has none.
  first: boolean;
  last: boolean;
}

// The pill at the list's head: "퀘스트", the number of today's Quests, and the round button that opens the Quest list
// on the whole screen. The pill itself takes no press.
function QuestPill({ count, onFullScreen }: { count: number | null; onFullScreen: () => void }): ReactElement {
  return (
    <View style={styles.pill}>
      <View style={styles.pillLabel}>
        <Icon color={kindTone.party.ink} name="flag" size={16} />
        <Text style={styles.pillName}>퀘스트</Text>
        {count === null ? null : (
          <Text style={styles.pillCount} testID="quest-count">
            {count}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityLabel="퀘스트 전체 화면으로 열기"
        accessibilityRole="button"
        hitSlop={space[2]}
        onPress={onFullScreen}
        style={({ pressed }) => [styles.fullScreen, pressed && styles.fullScreenPressed]}
      >
        <Icon color={color.ink} name="expand" size={16} />
      </Pressable>
    </View>
  );
}

// One Quest of today: its words at the left of its round, which tells 공개 from 비공개 by its icon. The rail runs
// behind the round.
function QuestRow({ row, first, last }: QuestRowProps): ReactElement {
  return (
    <Pressable
      accessibilityLabel={[row.kicker, row.title, row.meta].filter((part) => part !== '').join(' · ')}
      accessibilityRole="button"
      onPress={row.onPress}
      style={styles.row}
    >
      <View style={styles.words}>
        <Text numberOfLines={1} style={[styles.kicker, { color: row.kickerColor }]}>
          {row.kicker}
        </Text>
        <Text numberOfLines={1} style={styles.title}>
          {row.title}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {row.meta}
        </Text>
      </View>
      <View style={styles.nodeColumn}>
        {first && last ? null : (
          <View
            style={[styles.rail, { top: first ? LISTS.row / 2 : 0, bottom: last ? LISTS.row / 2 : -LISTS.rowGap }]}
          />
        )}
        <QuestRound onMap tone={row.tone} />
      </View>
    </Pressable>
  );
}

// What a press on a row does (`rowPressOf`). A class's row brings the map to its place at the "names" level and opens
// the card of the Place it is at, by the way a press on the building opens it (`selectPlace`), in place of an open
// card (P06 ticket 138). A class without a Place the Places hold closes an open card as the frame does, and says the
// class and the place. A booking party's row whose room request is out opens that answer again by the party's address
// (P10 ticket 13). Any other row opens the Quest's scene on the map by its address, `?scene=<questId>`, as the list on
// the whole screen does (`useQuestScene`). Only the last press acts once the Places come.
function usePress({ map, selection }: Pick<QuestListProps, 'map' | 'selection'>): (row: QuestRowView) => void {
  const showToast = useToast();
  const queryClient = useQueryClient();
  const presses = useRef(0);
  const live = useRef(selection);
  useEffect(() => {
    live.current = selection;
  });
  return (row) => {
    presses.current += 1;
    const asked = presses.current;
    const does = rowPressOf(row);
    if (does === 'reopen') {
      router.setParams({ card: `party:${row.id}` });
      return;
    }
    if (does === 'scene') {
      router.setParams({ scene: row.id });
      return;
    }
    if (row.position !== null) {
      map.goTo(row.position, 'names');
    }
    const saySo = (): void => {
      live.current.close();
      showToast(row.place === '' ? row.title : `${row.title} · ${row.place}`);
    };
    const { placeId } = row;
    if (placeId === null) {
      saySo();
      return;
    }
    void queryClient
      .query(placesQuery)
      .then(
        (places) => places.find(({ id }) => id === placeId) ?? null,
        (): null => null,
      )
      .then((place) => {
        if (asked !== presses.current) {
          return;
        }
        if (place === null) {
          saySo();
        } else {
          live.current.selectPlace(place);
        }
      });
  };
}

// A class pressed on the Quest list on the whole screen comes back by the main screen's address, `/main?quest=…`:
// it does what a press of its row here does, once the rows are known.
function useAskedQuest(rows: readonly QuestRowView[] | undefined, press: (row: QuestRowView) => void): void {
  const { quest } = useLocalSearchParams<{ quest?: string }>();
  useEffect(() => {
    if (quest === undefined || rows === undefined) {
      return;
    }
    router.setParams({ quest: undefined });
    const row = rows.find(({ id }) => id === quest);
    if (row !== undefined) {
      press(row);
    }
  }, [quest, rows, press]);
}

// The Quest list of the `Main` frame, at the right over the map: the round button that collapses the list, the pill,
// and today's Quests, joined by the rail, in a window of up to three rows. Without a Quest it says so. The 새내기
// 가이드's quests are not on it: the pill under the map opens them.
export function QuestList({ map, selection, room }: QuestListProps): ReactElement {
  const rows = useQuestRows().data;
  const [open, setOpen] = useState(true);
  const press = usePress({ map, selection });
  useAskedQuest(rows, press);
  const { top } = useSafeAreaInsets();
  const shown = listRows(room, top).quests;
  return (
    <View style={[styles.list, { top: listsTop(top) }]} testID="quest-list">
      <View style={styles.header}>
        <CollapseButton
          list="퀘스트 목록"
          onPress={() => {
            setOpen(!open);
          }}
          open={open}
          pill="right"
        />
        <QuestPill
          count={rows === undefined ? null : rows.length}
          onFullScreen={() => {
            router.push({ pathname: '/quests', params: { over: 'map' } });
          }}
        />
      </View>
      {open && rows !== undefined ? <Rows rows={questRows(rows, press)} shown={shown} /> : null}
    </View>
  );
}

function Rows({ rows, shown }: RowsProps): ReactElement | null {
  if (rows.length === 0) {
    return <Text style={styles.empty}>오늘 일정 없음</Text>;
  }
  if (shown === 0) {
    return null;
  }
  return (
    <View style={styles.rows}>
      <RowWindow
        rows={rows.map((row, index) => (
          <QuestRow first={index === 0} key={row.id} last={index === rows.length - 1} row={row} />
        ))}
        shown={shown}
        side="right"
        testID="quest-rows"
      />
    </View>
  );
}

const HEADER_GAP = 6;
const FULL_SCREEN = 32;
const NODE = 28;
const RAIL = 2;
// The frame keeps a title inside 146.
const TITLE_WIDTH = 146;

const styles = StyleSheet.create({
  list: {
    position: 'absolute',
    right: LISTS.side,
    alignItems: 'flex-end',
    width: LISTS.questsWidth,
    gap: LISTS.gap,
    pointerEvents: 'box-none',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: HEADER_GAP, pointerEvents: 'box-none' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
    height: LISTS.header,
    paddingRight: space[1],
    paddingLeft: 14,
    borderRadius: radius.full,
    backgroundColor: color.surface,
    boxShadow: shadow.float,
  },
  pillLabel: { flexDirection: 'row', alignItems: 'center', gap: HEADER_GAP },
  pillName: { ...text.label, color: color.ink },
  pillCount: { ...text.label, fontFamily: font.medium, color: color.inkMuted },
  fullScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    width: FULL_SCREEN,
    height: FULL_SCREEN,
    borderRadius: radius.full,
    backgroundColor: color.surfaceSubtle,
  },
  fullScreenPressed: { backgroundColor: color.surfaceSunken },
  rows: { alignSelf: 'stretch', pointerEvents: 'box-none' },
  // A row is as wide as its words and its round, at the right, and no wider than its column: the map beside it takes
  // the touch.
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: space[2],
    maxWidth: '100%',
    height: LISTS.row,
  },
  words: { alignItems: 'flex-end', flexShrink: 1 },
  kicker: { ...mapText.rowKicker, ...textHalo },
  title: { ...mapText.rowTitle, ...textHalo, maxWidth: TITLE_WIDTH, color: color.ink },
  meta: { ...mapText.rowLine, ...textHalo, color: color.inkMuted },
  nodeColumn: { alignItems: 'center', justifyContent: 'center', width: NODE, height: LISTS.row },
  rail: {
    position: 'absolute',
    left: (NODE - RAIL) / 2,
    width: RAIL,
    backgroundColor: color.inkMuted,
    boxShadow: shadow.mapRail,
  },
  empty: {
    ...mapText.empty,
    ...textHalo,
    alignSelf: 'flex-end',
    paddingVertical: space[2],
    paddingHorizontal: space[1],
    color: color.inkMuted,
    pointerEvents: 'none',
  },
});
