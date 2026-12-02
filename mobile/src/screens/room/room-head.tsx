/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, radius, space } from '@/design-system';
import { heldAlone } from '@/features/quests/adapter';
import { KIND_WORDS } from '@/features/quests/kind-words';
import type { RoomView } from '@/features/quests/room-adapter';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { PostHost } from '../party/post-content';

// The room's head (P06 ticket 90, moved out of `room-screen.tsx` for its length).

// The room's own kind word over its title: 혼자 for a Quest taken alone, else 비공개 파티 or 공개 파티.
function kindOf(room: RoomView): string {
  if (heldAlone(room.quest)) {
    return KIND_WORDS.alone;
  }
  return room.quest.joinPolicy === 'closed' ? KIND_WORDS.closedParty : KIND_WORDS.openParty;
}

// "파티 설정" with its values in grey at the right edge, "비공개 · 4명": a line to read, changed in 퀘스트 수정 (P06
// ticket 198). It stands under the room's `일정` (P06 ticket 180).
export function SettingsRow({ room }: { room: RoomView }): ReactElement {
  const { quest } = room;
  const values = `${quest.joinPolicy === 'closed' ? '비공개' : '공개'} · ${String(quest.capacity)}명`;
  return (
    <View
      accessibilityLabel={`${ROOM_WORDS.settings} ${values}`}
      accessible
      style={styles.settings}
      testID="room-settings"
    >
      <Text style={styles.settingsName}>{ROOM_WORDS.settings}</Text>
      <Text style={styles.settingsValues}>{values}</Text>
    </View>
  );
}

// The kind's chip and the title, the maker without a time, and the Quest's text (P06 ticket 90). The
// next step and the event are the `일정`'s rows, and '파티 설정' stands under them (P06 ticket 180).
export function Head({ room }: { room: RoomView }): ReactElement {
  const { quest, host, text: description } = room;
  return (
    <View style={styles.head}>
      <Text style={styles.kind} testID="room-kind">
        {kindOf(room)}
      </Text>
      <Text accessibilityRole="header" style={styles.title}>
        {quest.title}
      </Text>
      {host === null ? null : <PostHost line={host.line} name={host.name} />}
      {description === '' ? null : <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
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
  description: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.ink },
});
