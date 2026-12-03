/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { apiClient } from '@/api/client';
import { isRefusal } from '@/api/errors';
import { newIdempotencyKey } from '@/api/idempotency-key';
import { QUESTS_KEY, questsQuery, RECRUITING_KEY, SENT_INVITATIONS_KEY } from '@/api/queries';
import type { ShownQuest } from '@/api/quest-parts-types';
import type { Quest } from '@/api/types';
import { type NoticeIcon, useToast } from '@/design-system';
import { ownEventTimeOf, type StepChange } from '@/features/party/form-steps';
import { OWN_PARTY_WORDS, type OwnParty, ownPartyFor, ownPartyHref } from '@/features/events/own-party';
import {
  attendingTitleOf,
  changeOf,
  makingOf,
  meetingOf,
  type PartyForm,
  recruitingOf,
  staysAlone,
} from '@/features/party/making';
import { refusalWords } from '@/features/quests/refusals';
import { ROOM_WORDS } from '@/features/quests/room-words';
import { useAskForPush } from '@/push/push-ask-host';
import { trackAction } from '@/telemetry';
import { answerLost, type LostAttend, madeByLostAttend, useRetry } from './use-retry';

const NOT_SAVED = '저장하지 못했어요. 다시 시도해 주세요';
// Inviting into a 파티 its Holders fill at that moment; one with places left invites any number.
export const FULL_TO_INVITE = '자리가 다 차서 초대할 수 없어요';

// The Friends the main server refused to invite, and whether any was refused because the 파티 was full at that moment,
// which the toast says in place of the count: the Friends refused otherwise are the same 파티's.
export interface InviteRefusals {
  count: number;
  full: boolean;
}

// Invites each Friend, from the form and from the room's "+ 친구 초대".
export async function invite(questId: string, friends: readonly string[]): Promise<InviteRefusals> {
  const answers = await Promise.allSettled(friends.map((userId) => apiClient.inviteToQuest(questId, userId)));
  const refused = answers.flatMap((answer) => (answer.status === 'rejected' ? [answer.reason as unknown] : []));
  return { count: refused.length, full: refused.some((error) => isRefusal(error, 409, 'QUEST_FULL')) };
}

// What was done (`ROOM_WORDS`): changed, made alone, made with Friends, or posted, as the form's button said it.
function doneOf(form: PartyForm, editing: boolean, alone: boolean): string {
  if (editing) {
    return ROOM_WORDS.edited;
  }
  if (alone) {
    return ROOM_WORDS.madeAlone;
  }
  return ROOM_WORDS.recruited;
}

// "파티를 올렸어요 · 2명에게 초대 요청", and the Friends the main server refused after it.
function toastOf(done: string, editing: boolean, invited: number, refused: InviteRefusals): string {
  const main = editing || invited === 0 ? done : `${done} · ${String(invited)}명에게 초대 요청`;
  if (refused.count === 0) {
    return main;
  }
  return `${main} · ${refused.full ? FULL_TO_INVITE : `${String(refused.count)}명은 초대하지 못했어요`}`;
}

function sendStep(questId: string, step: StepChange): Promise<unknown> {
  if ('cancel' in step) {
    return apiClient.cancelSubQuest(questId, step.cancel);
  }
  return step.subQuestId === null
    ? apiClient.addSubQuest(questId, step.content, newIdempotencyKey())
    : apiClient.editSubQuest(questId, step.subQuestId, step.content);
}

// An edit: the Quest's fields, then its 일정 added, changed and taken away (P06 ticket 199). Whether it sent anything.
async function change(
  quest: ShownQuest,
  form: PartyForm,
  plan: readonly StepChange[],
  alone: boolean,
): Promise<boolean> {
  const fields = changeOf(quest, form, alone);
  if (Object.keys(fields).length > 0) {
    await apiClient.changeQuest(quest.id, fields);
  }
  for (const step of plan) {
    // oxlint-disable-next-line no-await-in-loop -- one after another, as the room saves its steps
    await sendStep(quest.id, step);
  }
  return Object.keys(fields).length > 0 || plan.length > 0;
}

// With an event, the Quest is the one attending it gives, which the form then changes: the recruiting, the event's
// step's own time where the User set one (P06 ticket 214), and `모이기` when the User meets before the event.
async function recruitFor(attended: Quest, form: PartyForm, elsewhere: boolean): Promise<void> {
  await apiClient.changeQuest(attended.id, recruitingOf(attended, form));
  const time = ownEventTimeOf(form);
  const step = attended.subQuests.find(({ attending }) => attending);
  if (time !== null && step !== undefined) {
    await apiClient.editSubQuest(attended.id, step.id, { title: step.title, ...time });
  }
  const meeting = meetingOf(form, elsewhere);
  if (meeting !== null) {
    await apiClient.addSubQuest(attended.id, meeting, newIdempotencyKey());
  }
}

export const STEPS_NOT_SAVED = '일부 일정을 저장하지 못했어요';

// The words of the room's toast when what follows attending fails, or null when it all went through. Attending makes
// the Quest alone, so the form's 일정 after the event's follow it one by one, in their order (P06 ticket 161).
async function finishAttended(attended: Quest, form: PartyForm, elsewhere: boolean): Promise<string | null> {
  try {
    await recruitFor(attended, form, elsewhere);
  } catch (error) {
    return refusalWords(error, {}, NOT_SAVED);
  }
  try {
    for (const { content } of form.steps) {
      // oxlint-disable-next-line no-await-in-loop -- the 일정 keep their order
      await apiClient.addSubQuest(attended.id, content, newIdempotencyKey());
    }
  } catch {
    return STEPS_NOT_SAVED;
  }
  return null;
}

// Attending would hand back the 파티 the User already holds for the event, which the form must not change: the User's
// Quests are read afresh first, as the 파티 may have been made on another device since the form opened. The one a lost
// attend of this form or card made is no such 파티: attending again hands it back to be filled in.
async function attend(
  queryClient: QueryClient,
  form: PartyForm,
  { eventId, alone }: { eventId: string; alone: boolean },
  lost: Map<string, LostAttend>,
): Promise<{ attended: Quest } | { held: Sending }> {
  const own = ownPartyFor(await queryClient.query({ ...questsQuery, staleTime: 0 }), eventId);
  if (own !== null && !madeByLostAttend(own, lost.get(eventId))) {
    return { held: { sent: 'held', own, toast: OWN_PARTY_WORDS[own.kind] } };
  }
  const from = Date.now();
  try {
    return { attended: await making(form, () => apiClient.attendGlobalEvent(eventId, attendingTitleOf(form), alone)) };
  } catch (error) {
    if (answerLost(error)) {
      lost.set(eventId, { from: lost.get(eventId)?.from ?? from, to: Date.now() });
    }
    throw error;
  }
}

function refetchAfter(queryClient: QueryClient): void {
  for (const queryKey of [QUESTS_KEY, RECRUITING_KEY, SENT_INVITATIONS_KEY]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

// A 파티 made, for the usage data: by attending a Global Event too, whether or not it made a new Quest.
function making<Answer>(form: PartyForm, request: () => Promise<Answer>): Promise<Answer> {
  return trackAction({ action: 'party_creation', visibility: form.visibility }, request);
}

// What sending did: `taken`, `refused` with the form kept, `room` when a step after attending the event failed and
// the Quest stays, which its room finishes, or `held` when the User already holds a 파티 for the event, which nothing
// changed and which the sender opens.
export type Sent = 'taken' | 'refused' | 'room' | 'held';

// What sending did, with the Quest it made or changed and the words of its toast. Whoever sends shows the toast and
// moves on: the form, or the chat's Proposal card. `invitesRefused`: a Friend was not invited, which the toast says
// with the alert icon although the Quest was made or changed.
export type Sending =
  | { sent: 'refused'; toast: string }
  | { sent: 'held'; own: OwnParty; toast: string }
  | { sent: 'taken' | 'room'; questId: string; toast: string; invitesRefused?: boolean; alone?: boolean };

// The icon of a sending's toast, for every one who shows it: ✓ only for a Quest made or changed with every Friend
// invited; a refusal, a step left to the room and a Friend left uninvited are failures, with the alert icon.
export function sendingIcon(sending: Sending): NoticeIcon {
  return sending.sent === 'taken' && sending.invitesRefused !== true ? 'success' : 'failure';
}

// The toast of a Quest made or changed; none for an edit that sent nothing and invited nobody (the review of PR 987).
function takenWords(
  form: PartyForm,
  { editing, alone, sentNothing }: { editing: boolean; alone: boolean; sentNothing: boolean },
  invited: number,
  refused: InviteRefusals,
): string {
  if (sentNothing && invited === 0 && refused.count === 0) {
    return '';
  }
  return toastOf(doneOf(form, editing, alone), editing, invited, refused);
}

// Sends the form: makes the Quest, for an event by attending it, or changes it, then invites the chosen Friends. It
// shows nothing and goes nowhere.
export function useSendParty(
  quest: ShownQuest | null,
): (form: PartyForm, friends: readonly string[], plan: readonly StepChange[], elsewhere?: boolean) => Promise<Sending> {
  const queryClient = useQueryClient();
  const askForPush = useAskForPush();
  const retry = useRetry();
  const refetch = (): void => {
    refetchAfter(queryClient);
  };
  return async (form, friends, plan, elsewhere = false) => {
    const alone = staysAlone(form, friends.length, quest);
    let questId: string;
    let attended: Quest | null = null;
    let sentNothing = false;
    try {
      if (quest !== null) {
        sentNothing = !(await change(quest, form, plan, alone));
        questId = quest.id;
      } else if (form.event === null) {
        const made = makingOf(form, alone);
        questId = (await making(form, () => apiClient.makeQuest(made, retry.keyFor(made)))).id;
      } else {
        const answer = await attend(queryClient, form, { eventId: form.event.id, alone }, retry.lost);
        if ('held' in answer) {
          return answer.held;
        }
        ({ attended } = answer);
        questId = attended.id;
      }
    } catch (error) {
      return { sent: 'refused', toast: refusalWords(error, {}, NOT_SAVED) };
    }
    retry.done();
    const left = attended === null ? null : await finishAttended(attended, form, elsewhere);
    if (left !== null) {
      refetch();
      return { sent: 'room', questId, toast: left };
    }
    const refused = await invite(questId, friends);
    const invited = friends.length - refused.count;
    refetch();
    if (invited > 0) {
      askForPush();
    }
    const toast = takenWords(form, { editing: quest !== null, alone, sentNothing }, invited, refused);
    return { sent: 'taken', questId, toast, invitesRefused: refused.count > 0, alone };
  };
}

// The form's sending: its toast, and the room when the Quest stays after a failed step.
export function useSend(
  quest: ShownQuest | null,
): (form: PartyForm, friends: string[], plan: readonly StepChange[], elsewhere: boolean) => Promise<Sending> {
  const sendParty = useSendParty(quest);
  const showToast = useToast();
  return async (form, friends, plan, elsewhere) => {
    const sending = await sendParty(form, friends, plan, elsewhere);
    if (sending.toast !== '') {
      showToast(sending.toast, { icon: sendingIcon(sending) });
    }
    if (sending.sent === 'room') {
      router.replace(`/room/${sending.questId}`);
    }
    if (sending.sent === 'held') {
      router.push(ownPartyHref(sending.own));
    }
    return sending;
  };
}
