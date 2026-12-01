/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, Icon, radius, space, text } from '@/design-system';
import { type QuestionRow, questionRows } from '@/features/assistant/turn-outcome';
import { turnOf } from '@/features/assistant/turn';
import type { ChatSheetControl } from '../chat-sheet';
import { AskedLine } from '../kind-square';
import { type ConversationRow, conversationLine, groupsOf } from './question-groups';

// What a screen reader hears of the question on screen, which the row's tint shows.
const ON_SCREEN = '지금';
// The time's column, as wide as "00:00", so that the questions stand in line; the time starts at its left.
const TIME_WIDTH = 48;
// The group names, the rows' times, and the marks at the right stand on the two lines of the card's inset
// (P04 ticket 49). A row's tint and press area reach this far past those lines, so that its words stay on them.
const BLEED = space[2];
// The touch area beyond words at a row's right, about 44 square.
const WORD_SLOP = { top: 6, bottom: 6, left: space[3], right: space[3] };
const TRASH = 20;
const TRASH_SLOP = (44 - TRASH) / 2;

interface QuestionListProps {
  rows: readonly QuestionRow[];
  // A question pressed, or a kept conversation's row: its turn on the map, in its conversation.
  onPick: (row: QuestionRow) => void;
  // The most the list takes; the card's content scrolls it, so that a drag on it moves the card as on any answer (P04
  // ticket 63).
  maxHeight?: number;
  // "모두 지우기": erases the kept conversations at once.
  onClearEarlier: () => void;
  // A kept conversation's trash: erases it at once, by its id.
  onRemoveEarlier: (conversation: number) => void;
  // The current conversation's trash, on its top row: erases it at once (P06 tickets 157 and 167).
  onRemoveCurrent: () => void;
}

// A row's time, its two lines, and what stands at its right; a question about a card has its kind's square (P06 ticket 85).
function RowWords({ time, first, second }: { time: string; first: string; second: string }): ReactElement {
  return (
    <>
      <Text numberOfLines={1} style={[styles.time, styles.timeWords]}>
        {time}
      </Text>
      <View style={styles.words}>
        <AskedLine asked={first} style={styles.asked} />
        {second === '' ? null : (
          <Text numberOfLines={1} style={styles.outcome}>
            {second}
          </Text>
        )}
      </View>
    </>
  );
}

// A conversation's trash at its row's right, inside the row's shade.
function Trash({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityLabel="이 대화 지우기"
      accessibilityRole="button"
      hitSlop={TRASH_SLOP}
      onPress={onPress}
      style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
    >
      <Icon color={color.inkMuted} name="trash" size={TRASH} />
    </Pressable>
  );
}

// One row: its shade, tinted while its answer is on screen, runs to the row's right edge, and what stands at its right
// is inside it, the chevron or the trash, on the same line in every row (P06 ticket 167).
function Row(props: {
  label: string;
  tinted: boolean;
  words: { time: string; first: string; second: string };
  onPress: () => void;
  onRemove?: () => void;
  chevron: boolean;
}): ReactElement {
  const { label, tinted, words, onPress, onRemove, chevron } = props;
  return (
    <View style={[styles.row, tinted && styles.onScreen]} testID="question-shade">
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ selected: tinted }}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
        testID="question-row"
      >
        <RowWords {...words} />
        {chevron && onRemove === undefined ? <Icon color={color.inkMuted} name="chevronRight" size={16} /> : null}
      </Pressable>
      {onRemove === undefined ? null : <Trash onPress={onRemove} />}
    </View>
  );
}

// A question of the current conversation. The one on screen is tinted, with nothing at its right; the others have a
// chevron. The top row, the latest question, holds the conversation's trash instead, which erases the whole
// conversation: inside the tint while the latest answer is on screen (P06 ticket 167).
function Question({
  row,
  onPress,
  onRemove,
}: {
  row: QuestionRow;
  onPress: () => void;
  onRemove?: () => void;
}): ReactElement {
  const label = [row.time, row.asked, row.outcome, row.onScreen ? ON_SCREEN : ''].filter((part) => part !== '');
  return (
    <Row
      chevron={!row.onScreen}
      label={label.join(', ')}
      onPress={onPress}
      onRemove={onRemove}
      tinted={row.onScreen}
      words={{ time: row.time, first: row.asked, second: row.outcome }}
    />
  );
}

// A kept conversation: its last question, the one a press takes it up again at; its trash erases it at once.
function Conversation(props: { row: ConversationRow; onPick: () => void; onRemove: () => void }): ReactElement {
  const { row, onPick, onRemove } = props;
  const second = conversationLine(row);
  const label = [row.last.time, row.last.asked, second].filter((part) => part !== '').join(', ');
  return (
    <Row
      chevron={false}
      label={label}
      onPress={onPick}
      onRemove={onRemove}
      tinted={false}
      words={{ time: row.last.time, first: row.last.asked, second }}
    />
  );
}

// "모두 지우기" at the group's right. Its words end at the row's right edge, where the rows' chevrons and trash marks
// end; the touch area reaches past them.
function WordButton(props: { words: string; onPress: () => void }): ReactElement {
  const { words, onPress } = props;
  return (
    <Pressable
      accessibilityLabel={words}
      accessibilityRole="button"
      hitSlop={WORD_SLOP}
      onPress={onPress}
      style={({ pressed }) => [styles.wordButton, pressed && styles.pressed]}
    >
      <Text style={styles.wordButtonWords}>{words}</Text>
    </Pressable>
  );
}

// The kept conversations: their header with "모두 지우기", which erases them at once (P06 ticket 167), and one row
// each. The current conversation stays, what "이어서 말하기" goes on from.
function Earlier(
  props: Pick<QuestionListProps, 'onPick' | 'onClearEarlier' | 'onRemoveEarlier'> & {
    rows: readonly ConversationRow[];
  },
): ReactElement {
  const { rows, onPick, onClearEarlier, onRemoveEarlier } = props;
  return (
    <>
      <View style={styles.groupRow}>
        <Text style={styles.group}>이전 대화</Text>
        <WordButton onPress={onClearEarlier} words="모두 지우기" />
      </View>
      {rows.map((row) => (
        <Conversation
          key={row.conversation}
          onPick={() => {
            onPick(row.last);
          }}
          onRemove={() => {
            onRemoveEarlier(row.conversation);
          }}
          row={row}
        />
      ))}
    </>
  );
}

// Every question of the conversations kept while the app runs (board 16), in the answer's card (board 6 of the
// 2026-11-22 redesign), with no title of its own (P06 ticket 167). The current conversation's questions come first ("지금 대화"), each
// with when it was asked and what it came to, the one on screen tinted (board 9). The kept conversations follow ("이전
// 대화"), one row each. A press brings that answer back to the map.
export function QuestionList(props: QuestionListProps): ReactElement {
  const { rows, onPick, maxHeight, onClearEarlier, onRemoveEarlier, onRemoveCurrent } = props;
  const { now, earlier } = groupsOf(rows);
  return (
    <View style={[styles.list, { maxHeight }]} testID="question-list">
      {/* The scroll reaches BLEED past the lines and pads back to them, so that Android's clip at its bounds leaves the
          rows' tint and rounded corners whole. */}
      <ScrollView
        contentContainerStyle={styles.rows}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={false}
        style={styles.scroll}
        testID="question-list-rows"
      >
        {earlier.length > 0 && now.length > 0 ? <Text style={[styles.group, styles.groupRow]}>지금 대화</Text> : null}
        {now.map((row, at) => (
          <Question
            key={row.turnId}
            onPress={() => {
              onPick(row);
            }}
            onRemove={at === 0 ? onRemoveCurrent : undefined}
            row={row}
          />
        ))}
        {earlier.length === 0 ? null : (
          <Earlier onClearEarlier={onClearEarlier} onPick={onPick} onRemoveEarlier={onRemoveEarlier} rows={earlier} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexShrink: 1 },
  groupRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
    minHeight: 36,
    paddingTop: space[2],
  },
  group: { ...text.caption, flexShrink: 1, color: color.inkSubtle },
  onScreen: { backgroundColor: color.blue50 },
  wordButton: { justifyContent: 'center', minHeight: 32 },
  wordButtonWords: { ...text.label, color: color.inkMuted },
  scroll: { marginHorizontal: -BLEED },
  rows: { paddingHorizontal: BLEED },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    paddingRight: BLEED,
    marginHorizontal: -BLEED,
    borderRadius: radius.md,
  },
  body: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    alignSelf: 'stretch',
    paddingVertical: space[2],
    paddingLeft: BLEED,
  },
  trash: { justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  // At least as wide as "00:00"; a large font widens it rather than wrapping the time.
  time: { minWidth: TIME_WIDTH },
  timeWords: { ...text.label, color: color.inkMuted },
  words: { flex: 1, minWidth: 0, gap: 2 },
  asked: { ...text.label, color: color.ink },
  outcome: { ...text.caption, color: color.inkMuted },
});

// The rows of the list for the conversations a control keeps, the turn on screen marked.
export function questionRowsOf(control: ChatSheetControl): QuestionRow[] {
  return questionRows({
    current: control.said,
    earlier: control.chat.earlier,
    outcomes: control.outcomes,
    waiting: control.asking,
    onScreen: control.framed ? (turnOf(control.chat.bubbles)?.id ?? null) : null,
  });
}
