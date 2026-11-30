/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlanInput } from './dto/answer.dto.js';

// What the User set on the time card of the answer on screen is carried with their next message (the user, 2026-11-30:
// "같이를 선택한 후에 저녁이라고 이어서 말하면 내가 선택한게 이어지려나?"): the people chosen with "+ 같이" and the
// window, which the line [Plan on screen: …] gives. A new conversation has no plan on screen, so it starts clean.

// The one rule of every planner for it (meal, meet, study). The window goes on only for the same meal, as the other
// conditions do (`constraintsOf`), and only one set on the card, which the line marks byHand: a dinner after a lunch
// takes its own times, and a time the User said is not kept for what they ask next (PR 899's review).
export const CARRIED_RULE =
  '- A new request of the same kind and day as the line [Plan on screen: …] (저녁, 저녁 먹자, 학생회관에서) keeps its friendIds, as the User chose them on its card, unless the message says otherwise: 혼자 drops the Friends, and a name changes them. It also keeps its from and until when the line has byHand, set on the card, and for a meal only for the same meal (a dinner after a lunch takes its own times); a time in the message changes them.';

interface Window {
  from: string | null;
  until: string | null;
}

// A window the model gives again as the plan on screen has it keeps that plan's mark of a time set on the card by hand,
// so that it may still run into the User's own items (P01 ticket 50); any other window is the User's words.
export function carriedWindow<Kept extends Window>(
  window: Kept,
  shown: PlanInput | null,
  { kind, date, meal }: { kind: PlanInput['kind']; date: string; meal?: 'lunch' | 'dinner' },
): Kept & { byHand?: true } {
  if (shown === null || shown.kind !== kind || !('window' in shown) || !('date' in shown) || shown.date !== date) {
    return window;
  }
  // A meal the model left out is the one the server picks, the plan on screen's for the same window.
  if (meal !== undefined && 'meal' in shown && shown.meal !== undefined && shown.meal !== meal) {
    return window;
  }
  const marked = 'byHand' in shown.window && shown.window.byHand === true;
  return marked && shown.window.from === window.from && shown.window.until === window.until
    ? { ...window, byHand: true }
    : window;
}
