/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Mention } from '@/api/mention-types';
import type { Tapped } from '@/api/lookup-types';
import type { OpenCard } from '@/api/request-context-types';
import { dismissKeyboard, useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { tabBarHeight } from '../shell/layout';
import type { ChatSheetControl } from './chat-sheet';

// The AI input's keyboard at the map's bottom, moved out of `map-bottom.tsx` (A04 ticket 09).

// How much higher the AI input stands while the keyboard is up: the keyboard's reach less what already lies under
// the bar, the navigation with the phone's own bar, which the keyboard covers. 0 while it is down. While the answer
// frame is shown the navigation gives way, and the bar stands above the phone's own bar or the keyboard.
export function useKeyboardLift(framed: boolean): { lift: number; keyboardUp: boolean } {
  const { bottom } = useSafeAreaInsets();
  const keyboard = useKeyboardHeight(bottom);
  const lift = framed ? Math.max(bottom, keyboard) : Math.max(0, keyboard - tabBarHeight(bottom));
  return { lift, keyboardUp: keyboard > 0 };
}

// A send puts the keyboard down, so that the frame's card shows the reply. `tapped` is what it goes with as pressed,
// such as the building of a card attached as the chat's context (P06 ticket 85).
export function sendWithKeyboardDown(
  send: ChatSheetControl['chat']['send'],
): (text: string, mentions?: readonly Mention[], tapped?: Tapped, card?: OpenCard) => void {
  return (text, mentions, tapped, card) => {
    dismissKeyboard();
    send(text, tapped, mentions?.length === 0 ? undefined : mentions, card);
  };
}
