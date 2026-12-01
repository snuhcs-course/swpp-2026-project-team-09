/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Chip, color, radius, space, text } from '@/design-system';
import { CheckBox } from '../../check-box';
import { type TellAct, useTellAct } from './act-stage';
import { DECLINE, Pill, Pills } from './library-parts';

// The room book card's choices: the room, the 사용 용도 and the nearest free starts as chips, and a media room's
// 서약서 with its "서약서 동의" box.

// The 서약서 and its "서약서 동의" box.
export function Pledge({
  words,
  agreed,
  onToggle,
}: {
  words: string;
  agreed: boolean;
  onToggle: () => void;
}): ReactElement {
  return (
    <View style={styles.pledge}>
      <Text style={styles.pledgeWords}>{words}</Text>
      <Pressable
        accessibilityLabel="서약서 동의"
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        onPress={onToggle}
        style={styles.agree}
      >
        <CheckBox checked={agreed} />
        <Text style={styles.agreeLabel}>서약서 동의</Text>
      </Pressable>
    </View>
  );
}

interface ChoicesProps<T extends string> {
  title: string;
  options: readonly T[];
  chosen: T | null;
  words?: (option: T) => string;
  onChoose: (option: T) => void;
}

export function Choices<T extends string>({
  title,
  options,
  chosen,
  words = String,
  onChoose,
}: ChoicesProps<T>): ReactElement {
  return (
    <View style={styles.choices}>
      <Text style={styles.choiceTitle}>{title}</Text>
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option}
            onPress={() => {
              onChoose(option);
            }}
            selected={option === chosen}
            size="sm"
          >
            {words(option)}
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { gap: space[1] },
  choiceTitle: { ...text.caption, color: color.inkMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pledge: { gap: space[2], padding: space[3], borderRadius: radius.md, backgroundColor: color.surface },
  pledgeWords: { ...text.caption, color: color.inkMuted },
  agree: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 36 },
  agreeLabel: { ...text.label, color: color.ink },
});

// 예약하기, which waits for the 사용 용도 and the 서약서, and 예약 안 함 at its left: in the row over the input inside the
// answer frame (P05 ticket 116), else under the card's choices.
export function RoomButtons({
  act,
  bubbleId,
  onBook,
  onDecline,
}: {
  act: TellAct | null;
  bubbleId: number;
  onBook: (() => void) | null;
  onDecline: () => void;
}): ReactElement | null {
  useTellAct(act, bubbleId, {
    words: '예약하기',
    onPress: onBook ?? onDecline,
    disabled: onBook === null,
    danger: false,
    secondary: { words: DECLINE, onPress: onDecline, disabled: false },
    // Drawn only while on screen, as under a follow-up answered in words (`KeptCards`, PR 953's review).
    forShown: true,
  });
  return act === null ? (
    <Pills>
      <Pill disabled={onBook === null} label="예약하기" onPress={onBook ?? onDecline} primary />
      <Pill label={DECLINE} onPress={onDecline} />
    </Pills>
  ) : null;
}
