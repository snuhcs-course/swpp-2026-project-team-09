/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, space, StepRound } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import { KIND_WORDS } from '@/features/quests/kind-words';
import type { RoomView } from '@/features/quests/room-adapter';
import { PostHost } from '../party/post-content';
import { RoomEvent } from './room-event';

// The room's head (P06 ticket 90, moved out of `room-screen.tsx` for its length).

// The room's own kind word over its title: 혼자 for a Quest taken alone, else 비공개 파티 or 공개 파티.
function kindOf(room: RoomView): string {
  if (heldAlone(room.quest)) {
    return KIND_WORDS.alone;
  }
  return room.quest.joinPolicy === 'closed' ? KIND_WORDS.closedParty : KIND_WORDS.openParty;
}

// The one line under the title in place of the time and place box (P06 ticket 90): the time and place of a Quest of
// one step or none, or, of several, the next step's number, name and line.
function Summary({ room }: { room: RoomView }): ReactElement | null {
  const { summary } = room;
  if (summary === null) {
    return null;
  }
  if (summary.step === null) {
    return (
      <Text style={styles.summary} testID="room-summary">
        {summary.line}
      </Text>
    );
  }
  const { number, title } = summary.step;
  return (
    <View style={styles.next} testID="room-summary">
      <StepRound number={number} stand="now" />
      <Text style={styles.nextWords}>
        {title === null ? null : <Text style={styles.nextName}>{`${title}  `}</Text>}
        {`다음 · ${summary.line}`}
      </Text>
    </View>
  );
}

// Whoever may change the Quest: its Leader, also of a Quest taken alone, but not of a seat's stay (P06 ticket 67).
function editsQuest(room: RoomView): boolean {
  return room.leads && room.quest.seatStay !== true;
}

// The 파티 edit screen, opened at the part pressed: the title or the text with the caret in it, or '파티 설정'.
function openEdit(room: RoomView, at: 'title' | 'description' | 'settings'): void {
  router.push({ pathname: '/party-form', params: { questId: room.quest.id, at } });
}

// The small pencil 파티 만들기 puts after its title and its text, here a press that opens the edit there.
function Pencil({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" hitSlop={space[3]} onPress={onPress}>
      <Icon color={color.inkSubtle} name="pencil" size={16} />
    </Pressable>
  );
}

// "파티 설정" with its values in grey, "비공개 · 4명"; with "›" and a press for whoever may change them.
function SettingsRow({ room }: { room: RoomView }): ReactElement {
  const { quest } = room;
  const values = `${quest.joinPolicy === 'closed' ? '비공개' : '공개'} · ${String(quest.capacity)}명`;
  const words = (
    <>
      <Text style={styles.settingsName}>파티 설정</Text>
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
    <Pressable
      accessibilityLabel={`파티 설정 ${values}`}
      accessibilityRole="button"
      onPress={() => {
        openEdit(room, 'settings');
      }}
      style={({ pressed }) => [styles.settings, pressed && styles.pressed]}
      testID="room-settings"
    >
      {words}
      <Icon color={color.inkSubtle} name="chevronRight" size={16} />
    </Pressable>
  );
}

// The kind word and the title, the maker without a time, the Quest's text and the one summary line, with the event's
// line, then '파티 설정'. The title and the text carry the pencil for whoever may change them; there is no 수정 in the
// app bar (P06 ticket 90), whose right end is kept for "지도에서 보기" once the Party scene is in.
export function Head({ room }: { room: RoomView }): ReactElement {
  const { quest, host, text: description } = room;
  const edits = editsQuest(room);
  return (
    <View style={styles.head}>
      <View>
        <Text style={styles.kind}>{kindOf(room)}</Text>
        <View style={styles.withPencil}>
          <Text accessibilityRole="header" style={[styles.title, styles.grow]}>
            {quest.title}
          </Text>
          {edits ? (
            <Pencil
              label="제목 수정"
              onPress={() => {
                openEdit(room, 'title');
              }}
            />
          ) : null}
        </View>
      </View>
      {host === null ? null : <PostHost line={host.line} name={host.name} />}
      {description === '' ? null : (
        <View style={styles.withPencil}>
          <Text style={[styles.description, styles.grow]}>{description}</Text>
          {edits ? (
            <Pencil
              label="소개 글 수정"
              onPress={() => {
                openEdit(room, 'description');
              }}
            />
          ) : null}
        </View>
      )}
      <Summary room={room} />
      {quest.globalEvent === null ? null : <RoomEvent event={quest.globalEvent} />}
      {quest.classQuest ? null : <SettingsRow room={room} />}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  grow: { flex: 1 },
  withPencil: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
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
  kind: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.33, color: color.ink },
  summary: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  next: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  nextWords: { flex: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkMuted },
  nextName: { fontFamily: font.semiBold, color: color.ink },
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
});
