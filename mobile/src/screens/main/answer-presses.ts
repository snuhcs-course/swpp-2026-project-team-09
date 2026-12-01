/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { AnswerDrawing } from '@/features/assistant/answer-marks';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { friendIdOf } from '@/features/map/adapter';
import { pressPlan } from './answer/answer-press';

const PICK_ID = 'answer:pick';
const ME_ID = 'answer:me';
const PERSON_ID = 'answer:person:';

// A mark whose card opens at a press, with its position.
export type OnMark = (id: string, position: LatLng, pick?: LatLng | null) => void;

export function takesNoPress(): boolean {
  return false;
}

export function ignoreMark(): void {
  // Without a card to open, a mark takes no press.
}

function isPick(id: string): boolean {
  return id === PICK_ID;
}

// The pick, the User's start, and the faces of the Plan's people open their cards.
function opensCard(id: string): boolean {
  return id === PICK_ID || id === ME_ID || id.startsWith(PERSON_ID);
}

// The marks of a Plan that take a press although they are no Plan's: those that open a card, the pick alone once the
// Plan is sent.
export function pressableWhile(sent: boolean): (id: string) => boolean {
  return sent ? isPick : opensCard;
}

// A press on a Friend's Avatar checks or unchecks their row in the time card, and opens picking first when it is not
// open, with them checked (P04 ticket 64).
function pickOnPress(pick: ShownAnswer['pick'], id: string): void {
  const userId = friendIdOf(id);
  if (userId !== null) {
    pick(userId);
  }
}

// A press on the map while a Plan is drawn: the pick opens its card, before the Plan is sent or after; before, the
// User's start and a face of the Plan's people open theirs, a candidate shows its Plan unless a recalculation is on its
// way, and a Friend's Avatar is picked.
export function planPress(
  drawing: AnswerDrawing,
  { pick, show, recalculating }: Pick<ShownAnswer, 'pick' | 'show' | 'recalculating'>,
  sent: boolean,
  onMark: OnMark,
): (id: string) => void {
  return (id) => {
    const thing = drawing.things.find((one) => one.id === id);
    if (thing !== undefined && pressableWhile(sent)(id)) {
      onMark(id, thing.position, drawing.pick);
      return;
    }
    if (sent) {
      return;
    }
    const planId = thing?.planId ?? null;
    if (planId !== null && recalculating) {
      return;
    }
    if (planId === null) {
      pickOnPress(pick, id);
    } else {
      show(planId);
    }
  };
}

// A press on the chosen place, its label included, is a press on the chosen Plan's row (P05 ticket 117, `pressPlan`):
// a meal's menu, a study place's spaces, an event's detail sheet, a 파티's scene, else the place's own card over the map
// (`onMark`); with nothing to show, the answer's sheet rises. Any other mark opens as before.
export function withMealMenu(
  control: {
    answer: Pick<ShownAnswer, 'answer' | 'plan' | 'openMenu' | 'openScene'> &
      Partial<Pick<ShownAnswer, 'index' | 'show'>>;
    card?: { raise: (earlier: boolean) => void };
  },
  onMark: OnMark,
): OnMark {
  return (id, position, pick) => {
    const { answer, plan } = control.answer;
    if (id !== PICK_ID || answer === null || plan === null) {
      onMark(id, position, pick);
      return;
    }
    const index = control.answer.index ?? answer.plans.findIndex(({ id: planId }) => planId === plan.id);
    const shown = { ...control.answer, index, show: control.answer.show ?? ignoreMark };
    const card = (): void => {
      onMark(id, position, pick);
    };
    const raise = (): void => {
      control.card?.raise(false);
    };
    pressPlan({ answer, shown, card, raise }, plan.id);
  };
}
