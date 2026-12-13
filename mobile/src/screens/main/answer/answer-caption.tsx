/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, Icon } from '@/design-system';
import { readAsked } from '@/features/assistant/card-context';
import { turnOf } from '@/features/assistant/turn';
import { useTourAnchor } from '@/features/tour/anchors';
import type { ChatSheetControl } from '../chat-sheet';
import { KindSquare } from '../kind-square';
import { MentionWords } from '../mention-words';
import { chipLook, CHIP_SLOP } from './card-header';

interface AnswerCaptionProps {
  control: ChatSheetControl;
  // Whether the list of questions is open in the card.
  listOpen: boolean;
  onList: () => void;
}

// What the caption says: the turn's question; nothing for a turn the app opened with its own words (a room-window
// Notification's "예약 창이 열렸어요", P04 ticket 42), which the card already shows and which the User did not ask.
function askedOf({ chat }: ChatSheetControl): string | null {
  const turn = turnOf(chat.bubbles);
  return turn === null || turn.after.some(({ id }) => id === turn.id) ? null : turn.asked;
}

// What the User asked, at the left of the card's header row (rule 5 of the 2026-11-22 redesign), as a chip with the
// history mark and "⌄" so that it reads as a control (P04 ticket 44): a press opens the conversation's earlier questions in the card. It takes the room "＋ 새 대화" and ✕ leave
// and gives way first, cut with "…" (P04 ticket 52). None when the User asked nothing.
export function AnswerCaption({ control, listOpen, onList }: AnswerCaptionProps): ReactElement | null {
  const sent = askedOf(control);
  // The control the Tour (P09) lights to say that a conversation is kept and how to see it again.
  const anchor = useTourAnchor('answer.history', undefined, sent !== null);
  if (sent === null) {
    return null;
  }
  // Asked about a card: its kind's square, and the User's own words (P06 ticket 85).
  const { kind, words: asked } = readAsked(sent);
  return (
    <Pressable
      onLayout={anchor.onLayout}
      ref={anchor.ref}
      accessibilityLabel={`${asked}, 이전 질문 ${listOpen ? '닫기' : '보기'}`}
      accessibilityRole="button"
      accessibilityState={{ expanded: listOpen }}
      hitSlop={CHIP_SLOP}
      onPress={onList}
      style={({ pressed }) => [chipLook.chip, styles.chip, pressed && chipLook.pressed]}
      testID="answer-caption"
    >
      <Icon color={color.inkMuted} name="history" size={14} />
      {kind === null ? null : <KindSquare kind={kind} />}
      <Text ellipsizeMode="tail" numberOfLines={1} style={[chipLook.words, styles.words]}>
        <MentionWords mentions={control.chat.bubbles.flatMap(({ mentions = [] }) => mentions)} words={asked} />
      </Text>
      <Icon color={color.inkMuted} name={listOpen ? 'chevronUp' : 'chevronDown'} size={14} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { flexShrink: 1 },
  words: { flexShrink: 1 },
});
