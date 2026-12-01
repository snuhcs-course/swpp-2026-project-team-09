/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { Text } from '@/design-system/scaled-text';
import { color, font, Icon, radius, shadow, size, space } from '@/design-system';
import { readAsked } from '@/features/assistant/card-context';
import { questionsOf } from '@/features/assistant/turn-outcome';
import { turnOf } from '@/features/assistant/turn';
import { typingWordsOf } from '@/features/assistant/typing-words';
import { markdownLabel } from './chat-markdown';
import type { ChatSheetControl } from './chat-sheet';
import { PAST_CHATS } from './layout';

// What the map screen's chip says while the answer is closed: the most recent conversation, the current one (board 17,
// P04 ticket 11) with whether a reply came while it was closed, or else the kept one left last, by its id (P06 ticket
// 167). Null while the answer is on screen or no conversation is left.
export interface MapChip {
  asked: string;
  unseen: boolean;
  conversation: number | null;
}

type Chipped = Pick<ChatSheetControl, 'framed' | 'said' | 'chat' | 'unseen'>;

const lastAsked = (bubbles: ChatSheetControl['said']): string =>
  questionsOf(bubbles).at(-1)?.asked ?? bubbles[0]?.text ?? '';

export function mapChipOf({ framed, said, chat, unseen }: Chipped): MapChip | null {
  if (framed) {
    return null;
  }
  if (said.length > 0) {
    return { asked: lastAsked(said), unseen, conversation: null };
  }
  const [recent] = chat.earlier;
  return recent === undefined ? null : { asked: lastAsked(recent.bubbles), unseen: false, conversation: recent.id };
}

export const MAP_PLACEHOLDER = '무엇이든 물어보세요';
export const CONTINUE_PLACEHOLDER = '이어서 말하기';

export const OLD_TURN_PLACEHOLDER = '여기서 이어 말하기';

// The AI input's placeholder: "이어서 말하기" in the answer, where a message goes on with the conversation, or the example
// of an answer the reply on screen gives ("예: 14:00부터 16:00", the rule of 2026-11-22); "여기서 이어 말하기" while an old
// turn is on screen, from which a message goes on (P06 ticket 167); on the main map, where a message always starts a
// new one, "무엇이든 물어보세요" (P04 ticket 33).
export function placeholderOf({ framed, chat, latest }: Pick<ChatSheetControl, 'framed' | 'chat' | 'latest'>): string {
  if (!framed) {
    return MAP_PLACEHOLDER;
  }
  if (!latest) {
    return OLD_TURN_PLACEHOLDER;
  }
  const reply = turnOf(chat.bubbles)?.after[0];
  const example = reply === undefined || chat.waiting ? null : typingWordsOf(markdownLabel(reply.text)).example;
  return example ?? CONTINUE_PLACEHOLDER;
}

interface PastChatsProps {
  control: ChatSheetControl;
  chip: MapChip;
  // From the stage's bottom: where the chip stands.
  bottom: number;
}

// The map screen's chip over the input, "이어서 · {question} ›": a press brings the current conversation's answer back
// (P04 ticket 33), or takes the kept one up again at its last turn (P06 ticket 167). A reply that came while the answer
// was closed puts a dot on the chip until the answer is shown again.
export function PastChats({ control, chip, bottom }: PastChatsProps): ReactElement {
  // A question asked about a card shows the User's own words (P06 ticket 85).
  const { words: asked } = readAsked(chip.asked);
  return (
    <Pressable
      accessibilityLabel={`이어서, ${asked}${chip.unseen ? ', 새 답 있음' : ''}`}
      accessibilityRole="button"
      hitSlop={(size.touchMin - PAST_CHATS.height) / 2}
      onPress={() => {
        dismissKeyboard();
        if (chip.conversation === null) {
          control.showAgain?.();
        } else {
          control.chat.resume(chip.conversation);
        }
      }}
      style={({ pressed }) => [styles.chip, { bottom }, pressed && styles.pressed]}
      testID="past-chats"
    >
      <Text ellipsizeMode="tail" numberOfLines={1} style={styles.words}>
        {`이어서 · ${asked}`}
      </Text>
      <Icon color={color.ink} name="chevronRight" size={14} />
      {chip.unseen ? <View style={styles.unseen} testID="continue-unseen" /> : null}
    </Pressable>
  );
}

// The dot of a reply not yet seen, at the chip's top right.
const UNSEEN = 10;

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    left: PAST_CHATS.left,
    maxWidth: '70%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: PAST_CHATS.height,
    paddingRight: 10,
    paddingLeft: 12,
    borderWidth: 1,
    borderColor: color.snuBlue,
    borderRadius: radius.full,
    backgroundColor: color.surface,
    boxShadow: shadow.float,
  },
  pressed: { backgroundColor: color.surfaceSunken },
  words: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: color.snuBlue },
  unseen: {
    position: 'absolute',
    top: -space[1],
    right: -space[1],
    width: UNSEEN,
    height: UNSEEN,
    borderRadius: UNSEEN / 2,
    borderWidth: 2,
    borderColor: color.surface,
    backgroundColor: color.danger,
  },
});
