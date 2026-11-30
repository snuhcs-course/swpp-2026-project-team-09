/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, radius, space, StepRound } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import { KIND_WORDS } from '@/features/quests/kind-words';
import type { RoomView } from '@/features/quests/room-adapter';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { PostHost } from '../party/post-content';
import { TextInPlace, TitleInPlace } from '../party/form/preview-fields';
import { RoomEvent } from './room-event';
import { SettingsSheet } from './settings-sheet';
import { useQuestChange } from './use-quest-change';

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

// The title or the text as typed, kept while the field is in use and set again from the Quest once it is left.
function useDraft(stored: string): [string, (words: string) => void, () => void] {
  const [draft, setDraft] = useState<string | null>(null);
  return [
    draft ?? stored,
    setDraft,
    () => {
      setDraft(null);
    },
  ];
}

// For whoever may change them, the title and the text are 파티 만들기's own fields, each with its pencil, typed in place
// (P06 ticket 90, the user: "그 화면에서 바로 될줄 알았는데"): leaving the field saves what changed, and an emptied title
// comes back as it was.
function EditedWords({ room }: { room: RoomView }): ReactElement {
  const { quest } = room;
  const changeQuest = useQuestChange();
  const [title, setTitle, dropTitle] = useDraft(quest.title);
  const [text, setText, dropText] = useDraft(quest.description);
  return (
    <>
      <TitleInPlace
        frameRef={null}
        marked={false}
        onChange={setTitle}
        onDone={() => {
          const next = title.trim();
          dropTitle();
          if (next !== '' && next !== quest.title) {
            void changeQuest(quest.id, { title: next });
          }
        }}
        value={title}
      />
      {room.host === null ? null : <PostHost line={room.host.line} name={room.host.name} />}
      <TextInPlace
        frameRef={null}
        marked={false}
        onChange={setText}
        onDone={() => {
          const next = text.trim();
          dropText();
          if (next !== quest.description) {
            void changeQuest(quest.id, { description: next });
          }
        }}
        required={false}
        value={text}
      />
    </>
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

// The kind word and the title, the maker without a time, the Quest's text, the summary line of a Quest of several
// steps, the event's line, and '파티 설정'. No screen opens from here: what may be changed is changed in place (P06
// ticket 90). The app bar's right end is kept for "지도에서 보기" once the Party scene is in.
export function Head({ room }: { room: RoomView }): ReactElement {
  const { quest, host, text: description } = room;
  return (
    <View style={styles.head}>
      <Text style={styles.kind} testID="room-kind">
        {kindOf(room)}
      </Text>
      {editsQuest(room) ? (
        <EditedWords room={room} />
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.title}>
            {quest.title}
          </Text>
          {host === null ? null : <PostHost line={host.line} name={host.name} />}
          {description === '' ? null : <Text style={styles.description}>{description}</Text>}
        </>
      )}
      <Summary room={room} />
      {quest.globalEvent === null ? null : <RoomEvent event={quest.globalEvent} />}
      {quest.classQuest ? null : <SettingsRow room={room} />}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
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
