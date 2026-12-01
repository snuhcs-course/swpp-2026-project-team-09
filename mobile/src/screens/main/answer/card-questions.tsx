/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { space, useToast } from '@/design-system';
import { turnOf } from '@/features/assistant/turn';
import { type TypingWords, typingWordsOf } from '@/features/assistant/typing-words';
import { koreaDateKey } from '@/korea-time';
import { markdownLabel } from '../chat-markdown';
import { lastReply } from '@/features/assistant/use-shown-answer';
import type { ChatSheetControl } from '../chat-sheet';
import { DockChip } from './dock-chips';
import { restOf } from './answer-rest';
import { FollowUpChips } from './follow-up-chips';
import { LeaveRow } from './leave-button';
import { pressOffer } from './refusal-reply';
import { QuestionList, questionRowsOf } from './question-list';
import { SENTENCE } from './line-types';

// Whether the list of questions is open in the card, and what opens and closes it.
export interface QuestionsOpen {
  open: boolean;
  toggle: () => void;
  close: () => void;
}

// A question above the keyboard takes up to three lines, a sentence up to two.
const QUESTION_LINES = 3;
const SENTENCE_LINES = 2;

// While typing, about two rows above the input.
export const TYPING_QUESTIONS_MAX = 150;

const ERASED = '대화를 지웠어요';
const ERASED_ALL = '이전 대화를 모두 지웠어요';
const UNDO = '되돌리기';

type Erasing = Pick<ChatSheetControl['chat'], 'clearEarlier' | 'removeCurrent' | 'removeEarlier'>;

// Every erasing is at once, and the notice offers 되돌리기 for its 3 s, which brings back what it erased as it was (P06
// ticket 168).
function useErasing(chat: Erasing): { [Key in keyof Erasing]: (...args: Parameters<Erasing[Key]>) => void } {
  const notice = useToast();
  // Nothing to bring back, as of a conversation that held only a question on its way: the words alone.
  const told = (words: string, undo: (() => void) | null): void => {
    notice(words, undo === null ? {} : { action: { label: UNDO, onPress: undo } });
  };
  return {
    clearEarlier: () => {
      told(ERASED_ALL, chat.clearEarlier());
    },
    removeCurrent: () => {
      told(ERASED, chat.removeCurrent());
    },
    removeEarlier: (id) => {
      told(ERASED, chat.removeEarlier(id));
    },
  };
}

// The conversations' questions in the card (board 6 of the 2026-11-22 redesign): a press shows that turn.
export function CardQuestions({
  control,
  onDone,
  maxHeight,
}: {
  control: ChatSheetControl;
  onDone: () => void;
  maxHeight?: number;
}): ReactElement {
  const { clearEarlier, removeCurrent, removeEarlier } = useErasing(control.chat);
  return (
    <QuestionList
      maxHeight={maxHeight}
      onClearEarlier={clearEarlier}
      onRemoveCurrent={removeCurrent}
      onRemoveEarlier={removeEarlier}
      onPick={(row) => {
        onDone();
        control.showTurn(row.turnId, row.conversation);
      }}
      rows={questionRowsOf(control)}
    />
  );
}

// The questions the caption opens. They take their whole height in the card's content, which scrolls them at every
// step (P04 ticket 63).
export function CaptionQuestions({ control, list }: { control: ChatSheetControl; list: QuestionsOpen }): ReactElement {
  return <CardQuestions control={control} onDone={list.close} />;
}

// The reply's words that stand above the keyboard (the rule of 2026-11-22): its question whole, up to three lines, or
// its first sentence, up to two, in the docked line's type. Nothing while the next reply is on its way.
function TypingLine({ said }: { said: TypingWords }): ReactElement | null {
  return said.words === '' ? null : (
    <Text numberOfLines={said.asks ? QUESTION_LINES : SENTENCE_LINES} style={styles.words} testID="typing-words">
      {said.words}
    </Text>
  );
}

// The ways to answer that the reply offers, which stay above the keyboard: its offers' chips, and 지도에서 고르기 and
// 시간 고르기 while the turn is the latest (P04 ticket 26). A Quest's 취소하기 or 나가기 row stays too (`LeaveRow`).
function TypingOffers({ control }: { control: ChatSheetControl }): ReactElement | null {
  const rest = restOf(control, turnOf(control.chat.bubbles)?.after ?? []);
  if (rest?.kind !== 'words') {
    return null;
  }
  const { offers } = rest.words;
  const today = koreaDateKey(now());
  const picks = control.latest
    ? (rest.words.picks ?? []).filter((offer) => offer.kind !== 'pick-time' || offer.date >= today)
    : [];
  const { send, waiting } = control.chat;
  return offers.length === 0 && picks.length === 0 ? null : (
    <View style={styles.offers} testID="typing-offers">
      {offers.map((offer) => (
        <DockChip
          disabled={waiting}
          key={offer.label}
          onPress={() => {
            pressOffer(offer, send);
          }}
          words={offer.label}
        />
      ))}
      {picks.map((offer) => (
        <DockChip
          disabled={waiting}
          key={offer.kind}
          onPress={() => {
            control.pick.start(offer);
          }}
          words={offer.label}
        />
      ))}
    </View>
  );
}

// While the keyboard is up on the answer, above the input (the rule of 2026-11-22): only what the User answers, never
// cut, in the type it has with the keyboard down. A reply that asks shows its question whole with the ways it offers to
// answer; one that asks nothing shows its first sentence, its offers, and its follow-ups. The conversation's questions
// open by the history chip alone, never by the input's focus (P04 ticket 52). The caption and the card's other buttons
// give way.
export function Typing({ control }: { control: ChatSheetControl }): ReactElement {
  const { bubbles, waiting } = control.chat;
  const reply = turnOf(bubbles)?.after[0];
  const said = reply === undefined || waiting ? null : typingWordsOf(markdownLabel(reply.text));
  const asks = said?.asks === true;
  return (
    <>
      {said === null ? null : <TypingLine said={said} />}
      <TypingOffers control={control} />
      {waiting ? null : <LeaveRow control={control} />}
      {waiting || asks ? null : <FollowUps control={control} />}
    </>
  );
}

// The follow-ups of the reply on screen while the keyboard is up, as one row of small chips over it: they are words to
// type, so they come with typing. None while the list of Friends to add or the time band moved whole takes the card.
function FollowUps({ control }: { control: ChatSheetControl }): ReactElement | null {
  const { answer, chat } = control;
  const reply = lastReply(chat.bubbles);
  const onScreen = reply !== undefined && (turnOf(chat.bubbles)?.after.includes(reply) ?? false);
  return answer.adding || answer.moving !== null || !onScreen ? null : (
    <FollowUpChips
      onAsk={(words) => {
        // As every send from the input does, so that the card shows the reply.
        dismissKeyboard();
        chat.send(words);
      }}
      reply={reply}
    />
  );
}

const styles = StyleSheet.create({
  // The answer's sentence's type, so that the words keep their look when the keyboard comes up (P01 ticket 19).
  words: SENTENCE,
  offers: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
