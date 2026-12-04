/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { type ActionButton, actionPressed } from '@/telemetry';

// A button under an answer that starts a task (P08 ticket 18): its press sends `assistant_action_pressed` and makes the
// answer the origin of the action it starts, then does what the button does.
export function pressedAs(button: ActionButton, onPress: () => void): () => void {
  return (): void => {
    actionPressed(button);
    onPress();
  };
}
