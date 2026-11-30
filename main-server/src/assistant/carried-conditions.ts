/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlanInput } from './dto/answer.dto.js';

// What the User set on the time card of the answer on screen is carried with their next message (the user, 2026-11-30:
// "같이를 선택한 후에 저녁이라고 이어서 말하면 내가 선택한게 이어지려나?"): the people chosen with "+ 같이" and the
// window, which the line [Plan on screen: …] gives. A new conversation has no plan on screen, so it starts clean.

// The one rule of every planner for it (meal, meet, study).
export const CARRIED_RULE =
  '- A new request of the same kind and day as the line [Plan on screen: …] (저녁, 저녁 먹자, 학생회관에서) keeps its friendIds and its from and until, as the User chose them on its card, unless the message says otherwise: 혼자 drops the Friends, a name changes them, and a time changes the window.';

interface Window {
  from: string | null;
  until: string | null;
}

// A window the model gives again as the plan on screen has it keeps that plan's mark of a time set on the card by hand,
// so that it may still run into the User's own items (P01 ticket 50); any other window is the User's words.
export function carriedWindow<Kept extends Window>(
  window: Kept,
  shown: PlanInput | null,
  { kind, date }: { kind: PlanInput['kind']; date: string },
): Kept & { byHand?: true } {
  if (shown === null || shown.kind !== kind || !('window' in shown) || !('date' in shown) || shown.date !== date) {
    return window;
  }
  const marked = 'byHand' in shown.window && shown.window.byHand === true;
  return marked && shown.window.from === window.from && shown.window.until === window.until
    ? { ...window, byHand: true }
    : window;
}
