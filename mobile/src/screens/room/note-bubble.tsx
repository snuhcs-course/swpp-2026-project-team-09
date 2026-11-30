/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { HolderNote } from '@/api/types';
import { color, font, Icon, radius, space, text } from '@/design-system';
import { agoWords } from '@/features/quests/room-adapter';
import { useNow } from '@/hooks/use-now';

const MINUTE_MS = 60_000;

interface NoteBubbleProps {
  note: HolderNote;
  // Set on the User's own, which is blue with a pencil at its end and takes a press.
  onEdit?: () => void;
}

// A member's 한마디 in its bubble, from where the words beside their face start, with how long ago it was written.
export function NoteBubble({ note, onEdit }: NoteBubbleProps): ReactElement {
  const ago = agoWords(note.notedAt, new Date(useNow(MINUTE_MS)));
  const words = <Text style={styles.words}>{note.text}</Text>;
  if (onEdit === undefined) {
    return (
      <View accessibilityLabel={`${note.text} · ${ago}`} accessible style={styles.line}>
        <View style={styles.bubble}>{words}</View>
        <Text style={styles.ago}>{ago}</Text>
      </View>
    );
  }
  return (
    <View style={styles.line}>
      <Pressable
        accessibilityLabel="내 한마디 고치기"
        accessibilityRole="button"
        accessibilityValue={{ text: `${note.text} · ${ago}` }}
        hitSlop={NOTE_SLOP}
        onPress={onEdit}
        style={[styles.bubble, styles.own]}
      >
        {words}
        <Icon color={color.blue600} name="edit" size={15} />
      </Pressable>
      <Text style={styles.ago}>{ago}</Text>
    </View>
  );
}

// Another member's 한마디 as one quiet line under their name, “words” and how long ago (P06 ticket 90).
export function NoteLine({ note }: { note: HolderNote }): ReactElement {
  const ago = agoWords(note.notedAt, new Date(useNow(MINUTE_MS)));
  return (
    <View accessibilityLabel={`${note.text} · ${ago}`} accessible style={styles.noteLine}>
      {/* The words their own Text, in the quotes. */}
      <Text style={styles.quote}>
        “<Text>{note.text}</Text>”
      </Text>
      <Text style={styles.ago}>{ago}</Text>
    </View>
  );
}

// Takes what the User presses, 36 high, to the least height of a touch.
export const NOTE_SLOP = { top: 6, bottom: 6 };

// The face's 40 and its gap of 12.
export const WORDS_START = 52;

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: space[2], marginLeft: WORDS_START },
  bubble: {
    flexShrink: 1,
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    borderTopLeftRadius: 4,
    backgroundColor: color.surfaceSubtle,
  },
  own: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 36, backgroundColor: color.blue50 },
  words: { flexShrink: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.ink },
  ago: { ...text.caption, paddingBottom: 2, color: color.inkMuted },
  noteLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space[2] },
  quote: { flexShrink: 1, fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.ink },
});
