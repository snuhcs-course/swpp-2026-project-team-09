/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { USER_MESSAGE_MAX } from '@/api/assistant-types';
import type { Tapped } from '@/api/lookup-types';
import type { Mention } from '@/api/mention-types';
import type { OpenCard } from '@/api/request-context-types';
import { space } from '@/design-system';
import { askedWith, type CardContext, CONTEXT_KINDS, contextPlaceholder } from '@/features/assistant/card-context';
import type { AskedExample } from './answer/asked-examples';
import type { ChatSheetControl } from './chat-sheet';
import { ContextChip } from './context-chip';
import { kindLook } from './kind-square';
import { placeholderOf } from './past-chats';
import type { CardAsk } from './use-card-ask';

// The window's width and the phone's font scale, which the hint's one line is measured by.
interface ScreenSize {
  width: number;
  fontScale: number;
}

export interface AskAbout {
  placeholder: string;
  // The field's most characters, less the words in front of them.
  maxLength: number;
  send: (text: string, mentions?: readonly Mention[]) => void;
  // Over the bar: the attached card's chip, then the answer's main button.
  beside: ReactNode;
  // Over the keyboard in place of the usual asks, while a card is attached.
  examples: readonly AskedExample[] | undefined;
}

// What the input does about the card on the map (P06 ticket 85): on the everyday map, the open or attached card's
// name in its hint; every message, the attached card named in front of the User's words; over the bar, the chip; and
// over the keyboard, the asks that fit its kind.
// The chip stands only while the keyboard is up: with it down, the room over the input is the lines' and the buttons'
// that stand there, and the input's hint names the card (PR 836's review).
export function askAbout(
  chat: ChatSheetControl,
  ask: CardAsk,
  send: (text: string, mentions?: readonly Mention[], tapped?: Tapped, card?: OpenCard) => void,
  { action, keyboardUp, screenSize }: { action: ReactNode; keyboardUp: boolean; screenSize: ScreenSize },
): AskAbout {
  const { attached } = ask;
  // On the map the open card is the one the next focus attaches, so the hint names it before the one attached.
  const about = chat.framed ? attached : (ask.open ?? attached);
  const chip =
    attached === null || !keyboardUp ? null : <ContextChip context={attached} onDrop={ask.drop} onOpen={ask.reopen} />;
  return {
    placeholder: about === null || chat.framed ? placeholderOf(chat) : contextPlaceholder(about, screenSize),
    send: (text, mentions) => {
      if (attached !== null) {
        ask.onSend();
      }
      send(askedWith(attached, text), mentions, ask.tapped, attached?.sent);
    },
    maxLength: USER_MESSAGE_MAX - askedWith(attached, '').length,
    beside:
      chip === null || action === null ? (
        (chip ?? action)
      ) : (
        <View style={styles.stack}>
          {chip}
          {action}
        </View>
      ),
    examples: attached === null ? undefined : examplesOf(attached.kind),
  };
}

function examplesOf(kind: CardContext['kind']): AskedExample[] {
  const { tint, icon } = kindLook(kind);
  return CONTEXT_KINDS[kind].examples.map((words) => ({ words, tint, icon }));
}

const styles = StyleSheet.create({
  stack: { gap: space[2] },
});
