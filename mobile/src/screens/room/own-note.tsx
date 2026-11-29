/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Dispatch, type ReactElement, type SetStateAction, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { HolderNote } from '@/api/types';
import { Button, color, font, Icon, radius, size, space, text, TextEntry } from '@/design-system';
import { lengthOf } from '@/design-system/length';
import { NOTE_SLOP, NoteBubble, WORDS_START } from './note-bubble';

// The main server takes at most this many.
const NOTE_MOST = 40;
// From the field's bottom to the form's: the gap, the buttons, the padding and the border.
const FOOT = space[3] + 40 + 14 + 1;

interface FormProps {
  typed: string;
  // Null closes the form.
  onType: Dispatch<SetStateAction<string | null>>;
  // True once the main server took it.
  onSave: (words: string) => Promise<boolean>;
}

// The form in place of the pill or the bubble, on the step form's grey box.
function NoteForm({ typed, onType, onSave }: FormProps): ReactElement {
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const save = (): void => {
    setSaving(true);
    void onSave(typed).then((saved) => {
      setSaving(false);
      if (saved) {
        // What was typed meanwhile stays.
        onType((now) => (now === typed ? null : now));
      }
    });
  };
  return (
    <View style={styles.form}>
      <View style={[styles.field, focused && styles.focused]}>
        <TextEntry
          accessibilityLabel="한마디"
          autoFocus
          most={NOTE_MOST}
          onBlur={() => {
            setFocused(false);
          }}
          onChangeText={onType}
          onFocus={() => {
            setFocused(true);
          }}
          placeholder="예: 회색 코트, 정문 왼쪽이에요"
          placeholderTextColor={color.inkMuted}
          style={styles.input}
          value={typed}
        />
      </View>
      <View style={styles.foot}>
        <Text style={styles.count}>{`${lengthOf(typed)}/${NOTE_MOST}`}</Text>
        <Button
          onPress={() => {
            onType(null);
          }}
          variant="secondary"
        >
          취소
        </Button>
        <Button disabled={saving} onPress={save}>
          남기기
        </Button>
      </View>
    </View>
  );
}

interface OwnNoteProps extends Omit<FormProps, 'typed'> {
  note: HolderNote | null;
  // What the form holds, or null while it is closed.
  typed: string | null;
}

// Under the User's own row: their 한마디, the pill that leaves one, or the form once either is pressed.
export function OwnNote({ note, typed, onType, onSave }: OwnNoteProps): ReactElement {
  if (typed !== null) {
    return <NoteForm onSave={onSave} onType={onType} typed={typed} />;
  }
  const open = (): void => {
    onType(note?.text ?? '');
  };
  if (note !== null) {
    return <NoteBubble note={note} onEdit={open} />;
  }
  return (
    <Pressable accessibilityRole="button" hitSlop={NOTE_SLOP} onPress={open} style={styles.pill}>
      <Icon color={color.snuBlue} name="edit" size={14} />
      <Text style={styles.pillWords}>한마디 남기기</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 36,
    marginLeft: WORDS_START,
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    backgroundColor: color.blue50,
  },
  pillWords: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.snuBlue },
  form: {
    gap: space[3],
    padding: 14,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.lg,
    backgroundColor: color.surfaceSubtle,
  },
  // Not on the input itself: on Android one that gains the ring loses its padding.
  field: {
    borderWidth: 1,
    borderColor: color.borderStrong,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  // Reaches down behind the buttons, so that the phone, which keeps the input above the keyboard, keeps them too.
  input: {
    ...text.bodyLg,
    minHeight: size.touchMin + FOOT,
    marginBottom: -FOOT,
    paddingTop: space[3],
    paddingBottom: space[3] + FOOT,
    paddingHorizontal: space[4],
    color: color.ink,
  },
  focused: { borderColor: color.focusRing, boxShadow: `0 0 0 1px ${color.focusRing}` },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  count: { ...text.caption, flex: 1, color: color.inkMuted },
});
