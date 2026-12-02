/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { questsQuery } from '@/api/queries';
import type { GlobalEvent } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import {
  color,
  EmptyState,
  ErrorState,
  eventText,
  FullScreenPanel,
  Icon,
  LoadingState,
  NO_RESULTS,
  radius,
  SearchField,
  space,
} from '@/design-system';
import { EVENT_SEARCH_HINT, type EventView, ownMarkOf, toEventViews } from '@/features/events/adapter';
import { type OwnParty, ownPartyFor } from '@/features/events/own-party';
import { useEventSources } from '@/features/events/use-events';
import type { FormEvent } from '@/features/party/making';
import { EventDetailSheet, type SheetAction } from '../../events/event-detail-sheet';
import { EventFact, PLACE_LINES, TITLE_LINES } from '../../events/event-row';
import { OwnPartyMark } from '../../events/own-party-mark';
import { useOpenOwnParty } from '../../events/use-party-create';

function eventOf(events: readonly GlobalEvent[], id: string): GlobalEvent | undefined {
  return events.find((event) => event.id === id);
}

// The event whose sheet is open: as the sheet shows it, as the form takes it, and the User's own 파티 of it.
interface Opened {
  view: EventView;
  event: FormEvent;
  own: OwnParty | null;
}

interface EventsProps {
  search: string;
  chosen: FormEvent | null;
  // An edit attends no event, so its picker marks none as the User's own 파티.
  editing: boolean;
  onOpen: (opened: Opened) => void;
}

// Every event, as the 행사 tab orders them by their start, or with a search those that match it.
function Events({ search, chosen, editing, onOpen }: EventsProps): ReactElement {
  const sources = useEventSources();
  const quests = useQuery(questsQuery).data ?? [];
  if (sources.data === undefined) {
    return sources.isError ? <ErrorState onRetry={sources.refetch} /> : <LoadingState />;
  }
  const { events } = sources.data;
  const views = toEventViews(sources.data, 'all', search);
  if (events.length === 0) {
    return <EmptyState words="예정된 행사가 없어요" />;
  }
  if (views.length === 0) {
    return <EmptyState words={NO_RESULTS} />;
  }
  return (
    <View>
      {views.map((view) => {
        const event = eventOf(events, view.id);
        const own = editing ? null : ownPartyFor(quests, view.id);
        return event === undefined ? null : (
          <PickerRow
            chosen={chosen?.id === view.id}
            key={view.id}
            onOpen={() => {
              onOpen({ view, event: { ...event, source: view.source }, own });
            }}
            own={own}
            view={view}
          />
        );
      })}
    </View>
  );
}

interface RowProps {
  view: EventView;
  chosen: boolean;
  own: OwnParty | null;
  onOpen: () => void;
}

const OPEN_OWN = '· 열기';

// An event's row, as the 행사 tab's (P06 ticket 15): the date column, a rule, the title on up to two lines, and the time
// and the place on lines of their own. The chosen one is light blue with a navy check. The row of an event the User
// already holds a 파티 for marks it as 파티 찾기/모집 does, with "· 열기" and a ›; it opens the sheet as every row does,
// whose button leads to that 파티 (P06 tickets 133 and 180).
function PickerRow({ view, chosen, own, onOpen }: RowProps): ReactElement {
  const mark = own === null ? null : ownMarkOf(own.quest, myUserId());
  const label = mark === null ? '' : ` · ${mark.badge.label} ${mark.fill} ${OPEN_OWN}`;
  return (
    <Pressable
      accessibilityLabel={`행사 · ${view.title}${label}`}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      onPress={onOpen}
      style={[styles.row, chosen && styles.rowChosen]}
    >
      <View style={styles.date} testID="picker-date">
        <Text style={styles.day}>{view.date.day}</Text>
        <Text numberOfLines={1} style={styles.dayLine}>
          {view.date.line}
        </Text>
      </View>
      <View style={styles.rule} />
      <View style={[styles.rowWords, (chosen || mark !== null) && styles.rowWordsChosen]} testID="picker-words">
        <Text lineBreakStrategyIOS="hangul-word" numberOfLines={TITLE_LINES} style={styles.rowTitle}>
          {view.title}
        </Text>
        <EventFact icon="clock" lines={1} words={view.hours} />
        {view.place === null ? null : <EventFact icon="pin" lines={PLACE_LINES} words={view.place} />}
        {mark === null ? null : <OwnPartyMark after={OPEN_OWN} mark={mark} />}
      </View>
      <RowEnd chosen={chosen} owned={mark !== null} />
    </Pressable>
  );
}

// The navy check of the chosen row, or the › of a row that leads to the User's 파티.
function RowEnd({ chosen, owned }: { chosen: boolean; owned: boolean }): ReactElement | null {
  if (owned) {
    return (
      <View style={styles.go}>
        <Icon color={color.inkFaint} name="chevronRight" size={20} />
      </View>
    );
  }
  return chosen ? (
    <View style={styles.check}>
      <Icon color={color.onPrimary} name="check" size={14} />
    </View>
  ) : null;
}

interface PickerProps {
  // The event chosen before: its row is marked, and its sheet offers "행사 빼기".
  chosen: FormEvent | null;
  onPick: (event: FormEvent | null) => void;
  onBack: () => void;
  editing: boolean;
}

// 관련 행사 고르기, the event picker of 파티 만들기: the search and every event in one list. A row opens the 행사 tab's
// sheet over it, whose "이 행사 선택" or "이 행사로 바꾸기" picks the event, and whose "행사 빼기" takes the chosen one
// out.
export function EventPicker({ chosen, onPick, onBack, editing }: PickerProps): ReactElement {
  const [search, setSearch] = useState('');
  const [opened, setOpened] = useState<Opened | null>(null);
  const openOwnParty = useOpenOwnParty();
  const own = opened?.own ?? null;
  return (
    <FullScreenPanel inner leave={{ kind: 'back', onPress: onBack }} title="관련 행사 고르기">
      <View style={styles.picker}>
        <SearchField label="행사 검색" onChangeText={setSearch} placeholder={EVENT_SEARCH_HINT} value={search} />
        <Events chosen={chosen} editing={editing} onOpen={setOpened} search={search} />
      </View>
      <EventDetailSheet
        action={own === null ? addAction(opened, chosen, onPick) : ownAction(own, openOwnParty)}
        event={opened?.view ?? null}
        onClose={() => {
          setOpened(null);
        }}
      />
    </FullScreenPanel>
  );
}

// "이 행사 선택", "이 행사로 바꾸기" over another event chosen, or "행사 빼기" for the event chosen already.
function addAction(opened: Opened | null, chosen: FormEvent | null, onPick: PickerProps['onPick']): SheetAction {
  return {
    kind: 'add',
    chosen: chosen === null ? 'none' : opened?.event.id === chosen.id ? 'this' : 'other',
    onPress: () => {
      if (opened !== null) {
        onPick(opened.event);
      }
    },
    onRemove: () => {
      onPick(null);
    },
  };
}

// The button to the User's own 파티 of the event, in its row's words: "내 파티 열기" for one they lead, "참여 중 열기" for
// one they joined. The sheet stays under the screen it opens, so back returns to it, then to the picker.
function ownAction(own: OwnParty, open: (own: OwnParty) => void): SheetAction {
  const { badge } = ownMarkOf(own.quest, myUserId());
  return {
    kind: 'own',
    words: `${badge.label} 열기`,
    onPress: () => {
      open(own);
    },
  };
}

// The date column is as wide as the 행사 tab's. The check sits level with the title's first line.
const DATE_WIDTH = 56;
const CHECK = 24;
const CHECK_DROP = (eventText.title.lineHeight - CHECK) / 2;

const styles = StyleSheet.create({
  picker: { gap: space[2], padding: space[4] },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: space[3],
    paddingHorizontal: space[3],
    borderBottomWidth: 1,
    borderBottomColor: color.border,
  },
  rowChosen: { backgroundColor: color.blue50 },
  date: { width: DATE_WIDTH },
  day: { ...eventText.day, color: color.ink },
  dayLine: { ...eventText.dayLine, color: color.inkMuted },
  rule: {
    alignSelf: 'stretch',
    width: 1,
    marginVertical: space[1],
    marginRight: space[4],
    backgroundColor: color.border,
  },
  rowWords: { flex: 1, minWidth: 0, gap: space[1] },
  // Clear of the check, which only the chosen row has.
  rowWordsChosen: { paddingRight: space[8] },
  rowTitle: { ...eventText.title, color: color.ink },
  go: { position: 'absolute', top: space[3] + CHECK_DROP, right: space[3] },
  check: {
    position: 'absolute',
    top: space[3] + CHECK_DROP,
    right: space[3],
    alignItems: 'center',
    justifyContent: 'center',
    width: CHECK,
    height: CHECK,
    borderRadius: radius.full,
    backgroundColor: color.snuBlue,
  },
});
