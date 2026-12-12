/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ActionButton, actionPressed, type Topic } from '@/telemetry';

// A button under an answer that starts a task (P08 ticket 18): its press sends `assistant_action_pressed` and makes the
// answer the origin of the action it starts, then does what the button does. `topic`: which of the answer's topics the
// button belongs to, when the caller knows (P08 ticket 21).
export function pressedAs(button: ActionButton, onPress: () => void, topic?: Topic): () => void {
  return (): void => {
    actionPressed(button, undefined, topic);
    onPress();
  };
}
