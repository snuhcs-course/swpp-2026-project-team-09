/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import type { ReactElement } from 'react';
import type { QuestOffer } from '@/api/party-change-types';
import type { Lookup } from '@/api/lookup-types';
import type { Refusal } from '@/api/refusal-types';
import { ButtonRow, type RowAction } from '@/design-system';
import { addingWordsOf } from '@/features/assistant/adding-words';
import { peopleOf, schedulesAlone } from '@/features/assistant/plan-input';
import { type SetQuest, setQuestOf } from '@/features/assistant/set-quest';
import { TourAnchor } from '@/features/tour/anchors';
import type { ChatSheetControl } from '../chat-sheet';
import { CHANGE_WORDS, type ProposalMaking } from '../chat-proposal-card';
import { leaveActionOf } from './leave-button';
import { lookupMainOf, lookupSecondaryOf, useLookupMain } from './lookup-card';
import { pressOffer } from './refusal-reply';
import { RoomOfferButton, roomOfferOn } from './room-offer';
import { lookupTakesTheMap } from '@/features/assistant/step-choice';
import { lookupReplyOf, onScreenOf, planShown } from './reply-words';
import type { StepBack } from '../library/act-stage';
import { toldActionOf, type Which } from './told-action';
import { topicOfInput } from '@/features/assistant/answer-kind';
import { pressedAs } from './pressed-as';

// The main button of the Plan on screen, beside the input: it says what it does.
export interface PlanAction {
  words: string;
  // What a screen reader says in place of the words, when they alone do not name what it acts on.
  label?: string;
  onPress: () => void;
  disabled: boolean;
  // Its request is on its way: the dots in place of its words (P05 ticket 116: a 파티's 참여하기).
  busy?: boolean;
  // A secondary choice on the same row, at the left (P04 ticket 50): 그대로 두기 beside a Quest the User holds.
  secondary?: { words: string; onPress: () => void; disabled: boolean };
  // Drawn in red: a booking's 예약 취소 (P01 ticket 15).
  danger?: boolean;
  // An armed step: the round ✕ at the left that un-arms it without acting (P01 ticket 21).
  back?: StepBack;
}

// "만들고 초대 보내기" for a Plan with a Friend, as "이대로 초대" made it into a Quest and invited them; "일정에 넣기" for a meal's Plan
// alone, as "여기로" took it; beside a Quest the User holds, "바꾸기" or "파티 보기", and "파티 보기" with no Plan. None once
// the Plan is sent, or for a Plan whose card tells its own (events, parties, a new recruiting Quest).
export function planActionOf(control: ChatSheetControl): PlanAction | null {
  const { answer: shown, invitation, framed } = control;
  const { answer, plan } = shown;
  if (!framed || answer === null || invitation.made !== null) {
    return null;
  }
  if (plan === null) {
    return noPlanAction(control);
  }
  // A study answer's group study room tells its own main button, as a booking ticket does (P10 ticket 11).
  if (!planShown(control.chat.bubbles, onScreenOf(control)) || plan.study?.group !== undefined) {
    return null;
  }
  const { kind } = answer.input;
  // Their cards tell their own actions to the same row (`RowFourButtons`, P05 ticket 116).
  if (kind === 'events' || kind === 'quests' || kind === 'new-quest') {
    return null;
  }
  const people = peopleOf(answer.input).length;
  // While a follow-up's reply is on its way the Plan on screen is about to be replaced.
  const disabled = shown.recalculating || invitation.sending || invitation.changing || control.chat.waiting;
  const set = setQuestOf(answer);
  if (set !== null) {
    // Once 바꾸기 changed the meeting, or 그대로 두기 left the Quest, the answer says so and offers nothing more.
    const chosen = invitation.changed !== null || invitation.left !== null;
    if (chosen) {
      return null;
    }
    const main = setQuestAction(set, control, disabled || invitation.changing);
    // After a 바꾸기 refused for good there is nothing left to keep or change: "파티 보기" alone (PR 514's review).
    if (invitation.refused !== null) {
      return main;
    }
    // 그대로 두기 waits while 바꾸기 or a recalculation is on its way: the answer it would leave is about to change.
    const keep = {
      words: '그대로 두기',
      onPress: invitation.leave,
      disabled: invitation.sending || invitation.changing || shown.recalculating,
    };
    return { ...main, secondary: keep };
  }
  if (people > 1) {
    const words = invitation.sending ? '보내는 중이에요' : '만들고 초대 보내기';
    return { words, onPress: pressedAs('create', invitation.invite, topicOfInput(answer.input.kind)), disabled };
  }
  const onPress = pressedAs('save', invitation.invite, topicOfInput(answer.input.kind));
  const save = { words: '퀘스트에 넣기', onPress, disabled };
  return schedulesAlone(answer.input, plan) ? save : null;
}

// No Plan beside a Quest the User holds, such as one asked with a Friend added who cannot come in it (P05 ticket 85): its
// reasons stand beside "파티 보기", where its people are changed, never alone. None once 그대로 두기 left it.
function noPlanAction(control: ChatSheetControl): PlanAction | null {
  const set = setQuestOf(control.answer.answer);
  const { changed, left } = control.invitation;
  if (set === null || changed !== null || left !== null || !planShown(control.chat.bubbles, onScreenOf(control))) {
    return null;
  }
  return partyAction(set.questId);
}

const partyAction = (questId: string): PlanAction => ({
  words: '파티 보기',
  onPress: () => {
    router.push(`/room/${questId}`);
  },
  disabled: false,
});

// Beside a Quest the User holds (P04 ticket 17): "바꾸기" makes the Plan in its place, or for a meeting changes that
// Quest in place, saying whom it invites when it adds Friends to it (P05 ticket 44); one the User may not change is changed in its 파티, which "파티 보기" opens.
function setQuestAction(set: SetQuest, { invitation, answer }: ChatSheetControl, disabled: boolean): PlanAction {
  // A 바꾸기 refused for good sends the User to the 파티 too.
  if (!set.changeable || invitation.refused !== null) {
    return partyAction(set.questId);
  }
  if (set.inPlace) {
    const onPress = (): void => {
      invitation.change(set.questId);
    };
    // Friends added to the meal the User holds: the press says whom it invites (P05 ticket 44).
    const { adding } = answer.answer ?? {};
    const words =
      adding === undefined || adding === null || adding.friends.length === 0 ? '바꾸기' : addingWordsOf(adding);
    return { words: invitation.changing ? '바꾸는 중이에요' : words, onPress, disabled };
  }
  return { words: invitation.sending ? '바꾸는 중이에요' : '바꾸기', onPress: invitation.invite, disabled };
}

// Every answer's actions stand in the one row over the input (P05 ticket 116), whichever card told them.
export function PlanActionButton({ action }: { action: PlanAction }): ReactElement {
  const { words, label, onPress, disabled, busy, danger, secondary, back } = action;
  // The Tour (P09) lights the row, and its press of it runs the main button's.
  return (
    <TourAnchor
      name="answer.main"
      press={() => {
        if (!disabled && busy !== true) {
          onPress();
        }
      }}
    >
      <AnswerRow
        back={back}
        main={{ label: words, accessibilityLabel: label, onPress, disabled, busy, danger }}
        other={
          secondary === undefined
            ? undefined
            : { label: secondary.words, onPress: secondary.onPress, disabled: secondary.disabled }
        }
      />
    </TourAnchor>
  );
}

// The answer's fixed row over the input: the cards' `ButtonRow` at the input's height, the two standing one over the
// other when their words do not fit their halves.
function AnswerRow({ main, other, back }: { main: RowAction; other?: RowAction; back?: StepBack }): ReactElement {
  return <ButtonRow back={back ?? null} main={main} other={other ?? null} size="bar" stackWhenLong />;
}

// The answer's main button beside the input: the Plan's, else that of the Lookup on screen when it docks ("길찾기",
// "길찾기", "만나기", or the first offer of a refusal beside it), else a reply's 파티 수정하기 (P04 ticket 25).
export type AnswerAction =
  | { kind: 'plan'; plan: PlanAction }
  | { kind: 'lookup'; lookup: Lookup; refusal: Refusal | null }
  | { kind: 'room'; offer: QuestOffer };

const PROPOSAL_MAKING_WORDS: Record<ProposalMaking, string> = {
  ready: '만들기',
  making: '만드는 중',
  made: '만들었어요',
  stale: '만들기',
};

// The button of the Proposal on the map (P04 ticket 06): "만들고 초대 보내기" when it invites someone, else "만들기", which
// makes the Quest as the Proposal card's 만들기 does; for a change of a made 파티 (ticket 25), the card's 바꾸기. None while
// no Proposal is drawn.
export function proposalActionOf(control: ChatSheetControl): PlanAction | null {
  const { proposal: shown, framed, leaving, chat } = control;
  if (!framed || shown === null) {
    return null;
  }
  const { bubbleId, proposal } = shown;
  const making = leaving.proposals.makingOf(bubbleId);
  const changes = proposal.change !== undefined;
  // At the left, as the card had it: 수정, which opens the party form, or 파티 보기 for a change (P05 ticket 116).
  const secondary = {
    words: changes ? '파티 보기' : '수정',
    onPress: (): void => {
      leaving.proposals.edit(bubbleId, proposal);
    },
    disabled: (making !== 'ready' && !changes) || chat.waiting,
  };
  if (changes) {
    return {
      words: CHANGE_WORDS[making],
      onPress: () => {
        leaving.proposals.make(bubbleId, proposal);
      },
      disabled: making !== 'ready' || chat.waiting,
      secondary,
    };
  }
  const ready = proposal.invitees.length > 0 ? '만들고 초대 보내기' : '만들기';
  return {
    words: making === 'ready' ? ready : PROPOSAL_MAKING_WORDS[making],
    onPress: pressedAs(
      'create',
      () => {
        leaving.proposals.make(bubbleId, proposal);
      },
      'party_new',
    ),
    disabled: making !== 'ready' || chat.waiting,
    secondary,
  };
}

// The button of the seat card's booking on the map (P04 ticket 07): the card's main action, "예약하기", or "로그인"
// while logged out of the library. None until the card told it.
export function bookingActionOf({ booking, bookingStage, framed, chat }: ChatSheetControl): PlanAction | null {
  const { seen, press } = bookingStage;
  if (!framed || booking === null || seen === null || seen.place !== booking.place || seen.words === null) {
    return null;
  }
  return { words: seen.words, onPress: press, disabled: seen.disabled || chat.waiting };
}

// A card's own actions, the one on screen of the cards that tell them (`toldActionOf`).
export function libraryActOf(control: ChatSheetControl, which?: Which): PlanAction | null {
  const { framed, chat, libraryAct } = control;
  return framed ? toldActionOf(libraryAct, chat.bubbles.at(-1)?.id, chat.waiting, which) : null;
}

// Of several requests (P04 ticket 09), the button is the shown step's action: its booking's, then its ticket's once
// booked (길찾기, 예약 취소; P10 ticket 29), or its Plan's, else the one its card tells, as a group study room's does
// alone (P10 ticket 16): the chains one request's button takes. None while a Lookup takes the map, whose own button
// the dock then shows (P03 ticket 23, rule 7).
function stepActionOf(control: ChatSheetControl): PlanAction | null {
  const { steps, activeStep, chat } = control;
  const step = steps?.steps[activeStep];
  const lookupTurn = lookupTakesTheMap(chat.bubbles.find(({ id }) => id === steps?.bubbleId));
  if (step === undefined || lookupTurn) {
    return null;
  }
  // A step the main server could not fit (`not-done`) may keep its answer, whose card still tells its actions (PR 953's
  // review): an events, 파티 or new 파티 step, or a 파티 step's 새로 모집.
  if (step.status !== 'shown') {
    return libraryActOf(control, 'shown');
  }
  return step.kind === 'seat' || step.kind === 'room'
    ? (bookingActionOf(control) ?? libraryActOf(control))
    : (planActionOf(control) ?? libraryActOf(control));
}

export function answerActionOf(control: ChatSheetControl): AnswerAction | null {
  // While the earlier questions cover the answer, its main button gives way: the list is for moving between questions
  // (P04 ticket 50).
  if (control.card.earlier.open) {
    return null;
  }
  // The latest turn's own action comes before the button of a scene the map keeps from a turn before (PR 953's review):
  // a Quest asked to be cancelled or left (취소하기, 나가기), and a refusal's offers.
  const own = leaveActionOf(control) ?? libraryActOf(control, 'turn');
  const plan =
    own ??
    (control.steps === null
      ? (planActionOf(control) ?? proposalActionOf(control) ?? bookingActionOf(control) ?? libraryActOf(control))
      : stepActionOf(control));
  if (plan !== null) {
    return { kind: 'plan', plan };
  }
  const room = control.framed ? roomOfferOn(control.chat.bubbles) : null;
  if (room !== null) {
    return { kind: 'room', offer: room };
  }
  const { lookup } = control.lookup;
  const reply = control.framed ? lookupReplyOf(control.chat.bubbles, onScreenOf(control)) : undefined;
  if (lookup === null || reply === undefined) {
    return null;
  }
  const refusal = reply.refusal ?? null;
  // An answer that only tells a fact (an hours or a menu answer) has no main action in the dock; its Place's card keeps
  // the way (P04 ticket 55). A refusal's offer beside it is still the reply's own.
  const fact = lookup.fact === true && refusal === null;
  return !fact && lookupMainOf(lookup, refusal) !== null ? { kind: 'lookup', lookup, refusal } : null;
}

interface LookupActionProps {
  control: ChatSheetControl;
  lookup: Lookup;
  refusal: Refusal | null;
}

function LookupActionButton({ control, lookup, refusal }: LookupActionProps): ReactElement | null {
  const { chat } = control;
  const main = useLookupMain({
    lookup,
    refusal,
    shown: control.lookup,
    onAsk: chat.send,
    addRecalculated: chat.addRecalculated,
  });
  const second = lookupSecondaryOf(refusal);
  const secondary =
    second === null
      ? undefined
      : {
          label: second.label,
          onPress: (): void => {
            pressOffer(second, chat.send);
          },
          disabled: chat.waiting,
        };
  // Disabled while the next reply is on its way: it would act on the turn before.
  return main === null ? null : (
    <AnswerRow main={{ label: main.label, onPress: main.onPress, disabled: chat.waiting }} other={secondary} />
  );
}

export function AnswerActionButton({
  action,
  control,
}: {
  action: AnswerAction;
  control: ChatSheetControl;
}): ReactElement {
  if (action.kind === 'plan') {
    return <PlanActionButton action={action.plan} />;
  }
  if (action.kind === 'room') {
    return <RoomOfferButton disabled={control.chat.waiting} offer={action.offer} />;
  }
  return <LookupActionButton control={control} lookup={action.lookup} refusal={action.refusal} />;
}
