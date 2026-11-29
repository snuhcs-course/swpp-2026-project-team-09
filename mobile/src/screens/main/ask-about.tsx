/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Mention } from '@/api/mention-types';
import { space } from '@/design-system';
import { askedWith, type CardContext, CONTEXT_KINDS, contextPlaceholder } from '@/features/assistant/card-context';
import type { AskedExample } from './answer/asked-examples';
import type { ChatSheetControl } from './chat-sheet';
import { ContextChip } from './context-chip';
import { kindLook } from './kind-square';
import { placeholderOf } from './past-chats';
import type { CardAsk } from './use-card-ask';

export interface AskAbout {
  placeholder: string;
  send: (text: string, mentions?: readonly Mention[]) => void;
  // Over the bar: the attached card's chip, then the answer's main button.
  beside: ReactNode;
  // Over the keyboard in place of the usual asks, while a card is attached.
  examples: readonly AskedExample[] | undefined;
}

// What the input does about the card on the map (P06 ticket 85): on the everyday map, the open or attached card's
// name in its hint; every message, the attached card named in front of the User's words; over the bar, the chip; and
// over the keyboard, the asks that fit its kind.
export function askAbout(
  chat: ChatSheetControl,
  ask: CardAsk,
  send: (text: string, mentions?: readonly Mention[]) => void,
  action: ReactNode,
): AskAbout {
  const { attached } = ask;
  const about = attached ?? (chat.framed ? null : ask.open);
  const chip = attached === null ? null : <ContextChip context={attached} onDrop={ask.drop} onOpen={ask.reopen} />;
  return {
    placeholder: about === null || chat.framed ? placeholderOf(chat) : contextPlaceholder(about),
    send: (text, mentions) => {
      send(askedWith(attached, text), mentions);
    },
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
