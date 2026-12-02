/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { friendsQuery, globalEventAnnouncersQuery, globalEventsQuery } from '@/api/queries';
import type { ShownQuest } from '@/api/quest-parts-types';
import type { SubQuestPlace } from '@/api/room-types';
import type { Friend, GlobalEvent } from '@/api/types';
import type { PickedPlace } from '@/features/places/picked-place';
import { sameSentPlace, usePlaceToSend } from '@/features/places/typed-place';
import {
  emptyForm,
  type FormEvent,
  formOf,
  invitable,
  leastCapacity,
  MAX_CAPACITY,
  staysAlone,
  type Missing,
  missingOf,
  type PartyForm,
  shownSubQuest,
} from '@/features/party/making';
import { dayMovesOf, withEvent } from '@/features/party/quest-day';
import { pickedOf } from '../../room/plan-form';
import { showMine } from '../use-party-actions';
import { eventWhere, type ProposalStart, type WhereStart } from './proposal-start';
import { useSend } from './use-send';

// What 파티 만들기 holds while the User fills it in, and its sending.

export interface FormProps {
  // The Quest edited, or null for a new one.
  quest: ShownQuest | null;
  // The edited Quest's event as the picker knows it.
  questEvent: FormEvent | null;
  // A new one's Global Event, chosen at the start.
  eventId: string | null;
  // A new one's Friend, invited at the start: the form opens as 비공개.
  friendId: string | null;
  // A new one filled from the chat's Proposal, whose 수정 opened the form.
  proposal: ProposalStart | null;
  // A new one from the Quest list's 퀘스트 만들기 (P06 ticket 190): it starts as a Quest taken alone, 비공개 for one,
  // and goes back to the list once made, whatever the User made of it.
  alone?: boolean;
}

export interface FormState {
  form: PartyForm;
  // A change, or one worked out from the form as it is then, so that a late one keeps what came before it.
  change: (next: Partial<PartyForm> | ((held: PartyForm) => Partial<PartyForm>)) => void;
  friends: Friend[];
  chosen: string[];
  setChosen: (ids: string[]) => void;
  most: number;
  // The least `인원`, and why it goes no lower.
  least: number;
  floor: string | null;
  words: string;
  setWords: (words: string) => void;
  picked: PickedPlace | null;
  setPicked: (place: PickedPlace | null) => void;
  // The required fields left empty that the last press of the button found, while they stay empty.
  marked: readonly Missing[];
  saving: boolean;
  // Sends the form, or marks the required fields left empty and gives them back, in the page's order.
  submit: () => readonly Missing[];
  pickEvent: (event: FormEvent | null) => void;
  // The edited Quest is made for an event, which the main server cannot change.
  eventLocked: boolean;
  editing: boolean;
  // The form makes, or keeps, a Quest taken alone: 인원 1 under 비공개 with nobody invited, and 퀘스트 in the words
  // (`staysAlone`).
  alone: boolean;
  // Something differs from what the form opened with: an edit's 수정 완료 waits for it.
  changed: boolean;
}

// The event of `/party-form?eventId=`, chosen once the Global Events are there.
function usePreselected(eventId: string | null, pick: (event: FormEvent) => void): void {
  const events = useQuery(globalEventsQuery).data;
  const announcers = useQuery(globalEventAnnouncersQuery).data;
  const done = useRef(false);
  useEffect(() => {
    const event = events?.find(({ id }) => id === eventId);
    if (done.current || event === undefined) {
      return;
    }
    done.current = true;
    pick({ ...event, source: announcers?.find((one) => one.eventId === event.id)?.announcer ?? null });
  }, [events, announcers, eventId, pick]);
}

// Choosing an event gives the form its time, and `어디서` its place; `행사 빼기` clears them. In an edit `행사 빼기`
// leaves them: the main server cannot change a Quest's event.
function useEventPick(
  setForm: (change: (held: PartyForm) => PartyForm) => void,
  setWords: (words: string) => void,
  setPicked: (place: PickedPlace | null) => void,
  { eventId, editing }: { eventId: string | null; editing: boolean },
): (event: FormEvent | null) => void {
  const pickEvent = useCallback(
    (event: FormEvent | null) => {
      setForm((held) => withEvent(held, event, editing));
      if (editing && event === null) {
        return;
      }
      const where = eventWhere(event);
      setWords(where.words);
      setPicked(where.picked);
    },
    [setForm, setWords, setPicked, editing],
  );
  usePreselected(eventId, pickEvent);
  return pickEvent;
}

// Where the edited Quest or the Proposal is, as `어디서` shows it at the start.
function useWhere(
  quest: ShownQuest | null,
  proposal: WhereStart | null,
): {
  words: string;
  setWords: (words: string) => void;
  picked: PickedPlace | null;
  setPicked: (place: PickedPlace | null) => void;
  changed: boolean;
} {
  const [start] = useState((): WhereStart => {
    if (proposal !== null) {
      return { words: proposal.words, picked: proposal.picked };
    }
    const subQuest = quest === null ? null : shownSubQuest(quest);
    return { words: subQuest?.place?.label ?? '', picked: pickedOf(subQuest) };
  });
  const [words, setWords] = useState(start.words);
  const [picked, setPicked] = useState(start.picked);
  return { words, setWords, picked, setPicked, changed: !sameSentPlace({ words, picked }, start) };
}

type Where = ReturnType<typeof useWhere>;

// Whether a new 파티 for an event meets at a place of the User's own, which its `모이기` then names: not the event's own
// place, nor the building that holds the event (the review of 2026-11-28), as a Place picked from the search or a
// Proposal's Place is. Unknown, the building counts as the User's own.
async function meetsElsewhere(
  where: WhereStart,
  event: FormEvent | null,
  place: SubQuestPlace | undefined,
): Promise<boolean> {
  if (event === null || place === undefined || sameSentPlace(where, eventWhere(event))) {
    return false;
  }
  if (!('placeId' in place) || event.place === null) {
    return true;
  }
  const at = await apiClient.findPlaceAt({ latitude: event.latitude, longitude: event.longitude }).catch(() => null);
  return !(at?.relation === 'inside' && at.place.id === place.placeId);
}

// Sends the form with its place named: back to the room or the post after an edit, to 내 파티 after making one, or back
// to the Quest list when it opened the form (P06 ticket 190). A
// Quest made from a Proposal is told to the chat, after which its card makes nothing more.
function useSubmit(
  { quest, proposal, alone: fromList = false }: Pick<FormProps, 'quest' | 'proposal' | 'alone'>,
  where: Where,
  setSaving: (saving: boolean) => void,
): (form: PartyForm, friends: string[]) => void {
  const send = useSend(quest);
  const placeToSend = usePlaceToSend();
  return (form, friends) => {
    setSaving(true);
    void placeToSend(where.words, where.picked)
      .then(async (place) => {
        const sent = { ...form, place };
        const elsewhere = quest === null && (await meetsElsewhere(where, form.event, place));
        return send(sent, friends, quest === null ? [] : dayMovesOf(quest, sent.day), elsewhere);
      })
      .then((sending) => {
        setSaving(false);
        if (sending.sent === 'taken' || sending.sent === 'room') {
          proposal?.made(sending.questId);
        }
        if (sending.sent === 'taken') {
          if (quest === null && fromList) {
            router.back();
          } else if (quest === null && sending.alone === true) {
            // A Quest taken alone is no 파티, so it is not in 내 파티 (P06 ticket 180): its room opens.
            router.replace(`/room/${sending.questId}`);
          } else if (quest === null) {
            showMine();
          } else {
            router.back();
          }
        }
      });
  };
}

// The form at the start: the edited Quest's, the Proposal's, or a new one's, 비공개 when opened from a Friend.
function startForm({ quest, questEvent, friendId, proposal, alone = false }: FormProps): PartyForm {
  if (quest !== null) {
    return formOf(quest, questEvent);
  }
  if (proposal !== null) {
    return proposal.form;
  }
  if (alone) {
    return { ...emptyForm(), visibility: 'private', capacity: 1 };
  }
  return friendId === null ? emptyForm() : { ...emptyForm(), visibility: 'private' };
}

// The Friends chosen at the start: the Proposal's, or the Friend a new one was opened from.
function startChosen({ quest, friendId, proposal }: FormProps): string[] {
  if (quest !== null) {
    return [];
  }
  if (proposal !== null) {
    return proposal.chosen;
  }
  return friendId === null ? [] : [friendId];
}

// Why `인원` goes no lower: the Friends invited, the members an edited Quest has, or 공개's two.
export function floorOf(holders: number, invited: number, form: PartyForm, editing: boolean): string | null {
  const least = leastCapacity(holders, 0, form.visibility);
  if (invited > 0 && holders + invited >= least) {
    return '나와 초대한 친구를 포함해요';
  }
  if (editing && holders > 1 && holders >= least) {
    return '지금 멤버 수보다 줄일 수 없어요';
  }
  return form.visibility === 'public' ? '공개 파티는 2명부터예요' : null;
}

// 인원 with the Friends chosen. Under 비공개 they raise 인원 to take them (P06 ticket 74); under 공개 they fill the places it
// leaves. `shown` is the form as it is shown and sent: the User's own 인원, raised to the floor while Friends need it,
// back when they go.
function capacityOf(
  form: PartyForm,
  holderCount: number,
  chosen: readonly string[],
): { most: number; shownChosen: string[]; least: number; shown: PartyForm } {
  // Under 공개 the places are counted from the 인원 shown, its floor of 2 included, not the User's own (PR 826's review).
  const floor = leastCapacity(holderCount, 0, form.visibility);
  const most =
    form.visibility === 'private'
      ? MAX_CAPACITY - holderCount
      : invitable({ ...form, capacity: Math.max(form.capacity, floor) }, holderCount);
  const shownChosen = chosen.slice(0, most);
  const least = leastCapacity(holderCount, shownChosen.length, form.visibility);
  return { most, shownChosen, least, shown: { ...form, capacity: Math.max(form.capacity, least) } };
}

// What the form holds, and its sending.
export function useFormState(props: FormProps): FormState {
  const { quest, eventId } = props;
  const editing = quest !== null;
  const holders = quest?.holders ?? [];
  const friends = (useQuery(friendsQuery).data ?? []).filter(({ id }) => !holders.some((holder) => holder.id === id));
  const [form, setForm] = useState<PartyForm>(() => startForm(props));
  const [opened] = useState(form);
  const [chosen, setChosen] = useState<string[]>(() => startChosen(props));
  const where = useWhere(quest, props.proposal);
  const [saving, setSaving] = useState(false);
  const [pressed, setPressed] = useState<readonly Missing[]>([]);
  const submit = useSubmit(props, where, setSaving);
  const picking = { eventId: editing ? null : eventId, editing };
  const pickEvent = useEventPick(setForm, where.setWords, where.setPicked, picking);
  const holderCount = Math.max(holders.length, 1);
  const { most, shownChosen, least, shown } = capacityOf(form, holderCount, chosen);
  const missing = missingOf(shown);
  return {
    form: shown,
    change: (next) => {
      setForm((held) => ({ ...held, ...(typeof next === 'function' ? next(held) : next) }));
    },
    friends,
    chosen: shownChosen,
    setChosen,
    most,
    least,
    floor: floorOf(holderCount, shownChosen.length, shown, editing),
    words: where.words,
    setWords: where.setWords,
    picked: where.picked,
    setPicked: where.setPicked,
    marked: pressed.filter((one) => missing.includes(one)),
    saving,
    submit: () => {
      setPressed(missing);
      if (missing.length === 0 && !saving) {
        submit(shown, shownChosen);
      }
      return missing;
    },
    pickEvent,
    eventLocked: (quest?.globalEvent ?? null) !== null,
    editing,
    alone: staysAlone(shown, shownChosen.length, quest),
    changed:
      shownChosen.length > 0 || where.changed || JSON.stringify(sentOf(shown)) !== JSON.stringify(sentOf(opened)),
  };
}

// The form as sending reads it: the title and the text trimmed, so that spaces alone change nothing.
function sentOf(form: PartyForm): PartyForm {
  return { ...form, title: form.title.trim(), description: form.description.trim() };
}

// The edited Quest's event, from the Global Events where they hold it, else from what the Quest says of it: an event
// that has ended is no longer listed.
export function eventOfQuest(
  quest: ShownQuest,
  events: readonly GlobalEvent[] | undefined,
  announcers: readonly { eventId: string; announcer: string }[],
): FormEvent | null {
  const { globalEvent } = quest;
  if (globalEvent === null) {
    return null;
  }
  const source = announcers.find(({ eventId }) => eventId === globalEvent.id)?.announcer ?? null;
  const listed = events?.find(({ id }) => id === globalEvent.id);
  if (listed !== undefined) {
    return { ...listed, source };
  }
  const subQuest = quest.subQuests.find(({ attending }) => attending) ?? null;
  return {
    ...globalEvent,
    description: '',
    startsAt: subQuest?.startsAt ?? quest.createdAt ?? '',
    endsAt: subQuest?.endsAt ?? null,
    place: subQuest?.place?.label ?? null,
    latitude: subQuest?.place?.latitude ?? 0,
    longitude: subQuest?.place?.longitude ?? 0,
    sourceUrl: null,
    source,
  };
}
