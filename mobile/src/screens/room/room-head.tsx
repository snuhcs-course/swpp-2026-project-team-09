/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, radius, space, StepRound } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import { KIND_WORDS } from '@/features/quests/kind-words';
import type { RoomView } from '@/features/quests/room-adapter';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { EventLine, PostHost } from '../party/post-content';
import { SettingsSheet } from './settings-sheet';

// The room's head (P06 ticket 90, moved out of `room-screen.tsx` for its length).

// The room's own kind word over its title: 혼자 for a Quest taken alone, else 비공개 파티 or 공개 파티.
function kindOf(room: RoomView): string {
  if (heldAlone(room.quest)) {
    return KIND_WORDS.alone;
  }
  return room.quest.joinPolicy === 'closed' ? KIND_WORDS.closedParty : KIND_WORDS.openParty;
}

// The one line under the title of a Quest of several steps (P06 ticket 90): the next step's number, name and line.
function Summary({ room }: { room: RoomView }): ReactElement | null {
  const { summary } = room;
  if (summary === null) {
    return null;
  }
  const { number, title, line } = summary;
  return (
    <View style={styles.next} testID="room-summary">
      <StepRound number={number} stand="now" />
      <Text style={styles.nextWords}>
        {title === null ? null : <Text style={styles.nextName}>{`${title}  `}</Text>}
        {`다음 · ${line}`}
      </Text>
    </View>
  );
}

// Whoever may change the Quest: its Leader, also of a Quest taken alone, but not of a seat's stay (P06 ticket 67).
function editsQuest(room: RoomView): boolean {
  return room.leads && room.quest.seatStay !== true;
}

// The small pencil after the title, which 파티 만들기 also draws: a press opens the 파티 form filled with the Quest, one
// form for making and changing it, for every kind (P06 ticket 90, the user: "파티 만들기의 UI를 재활용하는게 best").
function Pencil({ room }: { room: RoomView }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={ROOM_WORDS.edit}
      accessibilityRole="button"
      hitSlop={space[3]}
      onPress={() => {
        router.push({ pathname: '/party-form', params: { questId: room.quest.id } });
      }}
    >
      <Icon color={color.inkSubtle} name="pencil" size={18} />
    </Pressable>
  );
}

// "파티 설정" with its values in grey, "비공개 · 4명"; with "›" for whoever may change them, a press that opens the
// settings in the shared bottom sheet.
function SettingsRow({ room }: { room: RoomView }): ReactElement {
  const { quest } = room;
  const [open, setOpen] = useState(false);
  const values = `${quest.joinPolicy === 'closed' ? '비공개' : '공개'} · ${String(quest.capacity)}명`;
  const words = (
    <>
      <Text style={styles.settingsName}>{ROOM_WORDS.settings}</Text>
      <Text style={styles.settingsValues}>{values}</Text>
    </>
  );
  if (!editsQuest(room)) {
    return (
      <View style={styles.settings} testID="room-settings">
        {words}
      </View>
    );
  }
  return (
    <>
      <Pressable
        accessibilityLabel={`${ROOM_WORDS.settings} ${values}`}
        accessibilityRole="button"
        onPress={() => {
          setOpen(true);
        }}
        style={({ pressed }) => [styles.settings, pressed && styles.pressed]}
        testID="room-settings"
      >
        {words}
        <Icon color={color.inkSubtle} name="chevronRight" size={16} />
      </Pressable>
      <SettingsSheet
        onClose={() => {
          setOpen(false);
        }}
        open={open}
        quest={quest}
      />
    </>
  );
}

// The kind's chip and the title with its pencil, the maker without a time, the Quest's text, the summary line of a
// Quest of several steps, the event's line, and '파티 설정' (P06 ticket 90). The app bar's right end is kept for "지도에서 보기" once the Party scene is in.
export function Head({ room }: { room: RoomView }): ReactElement {
  const { quest, host, text: description } = room;
  return (
    <View style={styles.head}>
      <Text style={styles.kind} testID="room-kind">
        {kindOf(room)}
      </Text>
      <View style={styles.titleLine}>
        <Text accessibilityRole="header" style={[styles.title, styles.grow]}>
          {quest.title}
        </Text>
        {editsQuest(room) ? <Pencil room={room} /> : null}
      </View>
      {host === null ? null : <PostHost line={host.line} name={host.name} />}
      {description === '' ? null : <Text style={styles.description}>{description}</Text>}
      <Summary room={room} />
      {quest.globalEvent === null ? null : <EventLine event={quest.globalEvent} />}
      {quest.classQuest ? null : <SettingsRow room={room} />}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  titleLine: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  grow: { flex: 1 },
  pressed: { opacity: 0.6 },
  settings: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: color.border,
  },
  settingsName: { flex: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  settingsValues: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  // The kind's one chip over the title (P06 ticket 90).
  kind: {
    alignSelf: 'flex-start',
    paddingHorizontal: space[2],
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: color.surfaceSubtle,
    fontFamily: font.semiBold,
    fontSize: 12,
    lineHeight: 22,
    color: color.inkMuted,
  },
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.33, color: color.ink },
  next: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  nextWords: { flex: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  nextName: { fontFamily: font.semiBold, color: color.ink },
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
});
