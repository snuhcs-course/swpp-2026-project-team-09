/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { QuestProposal } from '@/api/assistant-types';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { Friend, GlobalEvent, Place } from '@/api/types';
import type { PickedPlace } from '@/features/places/picked-place';
import { type Announcer, type FormStep, type PartyForm, proposalForm } from '@/features/party/making';

// What `어디서` holds: the words shown, and the place picked behind them.
export interface WhereStart {
  words: string;
  picked: PickedPlace | null;
}

// The form a Proposal of the Assistant's opens with, before the User corrects it.
export interface ProposalStart {
  form: PartyForm;
  // The Friends to invite.
  chosen: string[];
  // The form made the Quest, by its id.
  made: (questId: string) => void;
}

// `어디서` as choosing an event fills it: the event's place as a point with its words, or nothing.
export function eventWhere(event: GlobalEvent | null): WhereStart {
  const place = event?.place ?? null;
  if (event === null || place === null) {
    return { words: '', picked: null };
  }
  return {
    words: place,
    picked: { placeId: null, position: { latitude: event.latitude, longitude: event.longitude }, words: place },
  };
}

// `어디서` of a Proposal: its Place as the map view gives one of the list, else its event's place as choosing the event
// gives it. A Place the list no longer has keeps its name alone, which sending names again.
function whereOf({ place, globalEvent }: QuestProposal, places: readonly Place[]): WhereStart {
  if (place === null) {
    return eventWhere(globalEvent);
  }
  const listed = places.find(({ id }) => id === place.id);
  const picked =
    listed === undefined
      ? null
      : { placeId: place.id, position: { latitude: listed.latitude, longitude: listed.longitude }, words: place.name };
  return { words: place.name, picked };
}

// The first step of the 일정 a Proposal fills, editable: its time and place, under its title, or for an event the
// `모이기` before it, as the card's own 만들기 adds it (`meetingOf`); the event's row shows the event's.
function stepOf(proposal: QuestProposal, form: PartyForm, where: WhereStart): FormStep[] {
  const { globalEvent } = proposal;
  if (globalEvent !== null && proposal.startsAt === globalEvent.startsAt) {
    return [];
  }
  const title = globalEvent === null ? form.title : '모이기';
  const content = { title, startsAt: form.startsAt, ...(form.place === undefined ? {} : { place: form.place }) };
  return [{ key: newIdempotencyKey(), content, ...where }];
}

// The form 수정 on a Proposal opens: its fields as `proposalForm` fills them, with no photo or tags, the Friends to
// invite who are still the User's Friends, and its time and place as the first step of its 일정. The event is set as
// it is, not chosen again, so that the Proposal's title stays.
export function proposalStart(
  proposal: QuestProposal,
  {
    announcers,
    places,
    friends,
  }: { announcers: readonly Announcer[]; places: readonly Place[]; friends: readonly Friend[] },
): Omit<ProposalStart, 'made'> {
  const chosen = proposal.invitees.map(({ id }) => id).filter((id) => friends.some((friend) => friend.id === id));
  const form = proposalForm(proposal, announcers);
  const steps = stepOf(proposal, form, whereOf(proposal, places));
  return { form: { ...form, startsAt: null, place: undefined, steps }, chosen };
}
