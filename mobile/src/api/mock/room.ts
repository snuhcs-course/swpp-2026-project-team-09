/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ApiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import type { PlaceAt, SubQuestContent, SubQuestPlace } from '@/api/room-types';
import type { LatLng, SubQuest } from '@/api/types';
import type { JoinRequest } from '@/api/waiting-types';
import { answer } from './answer';
import { frameTime, ME } from './data/frame';
import { MY_PARTY, QUESTS } from './data/quests';
import { PLACES } from './data/places';
import { mockMadeQuests } from './plan-quest';
import { forgetMadeQuest, markMockDone, withMockDone } from './plan-quest';

// The room's operations as the main server answers them. The mock keeps no change: the next read is the frame's again.

const SENT_INVITATIONS: JoinRequest[] = [
  { id: 'si-1', user: { id: 'f7', name: '이서연', department: '경영학과' }, sentAt: frameTime('10:45') },
];

const INSIDE_METRES = 60;
const NEAR_METRES = 400;
const METRES_PER_DEGREE = 111_000;

function metresBetween(one: LatLng, other: LatLng): number {
  const across = (one.longitude - other.longitude) * Math.cos((one.latitude * Math.PI) / 180);
  return Math.hypot(one.latitude - other.latitude, across) * METRES_PER_DEGREE;
}

function placeAt(position: LatLng): PlaceAt {
  const [nearest] = PLACES.toSorted((one, other) => metresBetween(position, one) - metresBetween(position, other));
  if (nearest === undefined || metresBetween(position, nearest) > NEAR_METRES) {
    return { place: null, relation: 'none' };
  }
  return { place: nearest, relation: metresBetween(position, nearest) <= INSIDE_METRES ? 'inside' : 'near' };
}

// The place a Sub Quest is kept with, from the place sent: a Place of the list, a point with its words, or words alone
// without a position.
export function storedPlace(place: SubQuestPlace | undefined): SubQuest['place'] {
  const named = place !== undefined && 'placeId' in place ? PLACES.find(({ id }) => id === place.placeId) : undefined;
  if (named !== undefined) {
    return { placeId: named.id, label: named.name, latitude: named.latitude, longitude: named.longitude };
  }
  return place === undefined || 'placeId' in place
    ? null
    : { placeId: null, latitude: null, longitude: null, ...place };
}

function subQuestOf(content: SubQuestContent): SubQuest {
  return {
    id: `sub-quest-${content.startsAt ?? content.title}`,
    attending: false,
    title: content.title,
    startsAt: content.startsAt,
    endsAt: content.endsAt ?? null,
    place: storedPlace(content.place),
    completion: 'by_hand',
    cancelled: false,
    ended: false,
  };
}

async function nothing(operation: keyof ApiClient): Promise<void> {
  await answer(operation, () => null);
}

type MockRoom = Pick<
  ApiClient,
  | 'getQuest'
  | 'dropQuest'
  | 'addSubQuest'
  | 'editSubQuest'
  | 'cancelSubQuest'
  | 'markQuestDone'
  | 'unmarkQuestDone'
  | 'handOverQuest'
  | 'removeHolder'
  | 'writeHolderNote'
  | 'endQuest'
  | 'acceptJoinRequest'
  | 'declineJoinRequest'
  | 'listSentInvitations'
  | 'cancelInvitation'
  | 'openParty'
  | 'joinParty'
  | 'leaveParty'
  | 'setPartySharing'
  | 'removePartyMember'
  | 'endParty'
  | 'findPlaceAt'
>;

export const mockRoom: MockRoom = {
  getQuest: (questId) =>
    answer('getQuest', () => {
      // The mock's Quests, and those its Plans made, which 내 퀘스트 lists too (P06 ticket 68).
      const quest = withMockDone([...QUESTS, ...mockMadeQuests()]).find(({ id }) => id === questId);
      if (quest === undefined) {
        throw new ApiError(404, 'QUEST_NOT_FOUND');
      }
      return quest;
    }),
  dropQuest: async (questId) => {
    await nothing('dropQuest');
    forgetMadeQuest(questId);
  },
  addSubQuest: (_questId, content) => answer('addSubQuest', () => subQuestOf(content)),
  editSubQuest: (_questId, _subQuestId, content) => answer('editSubQuest', () => subQuestOf(content)),
  cancelSubQuest: () => nothing('cancelSubQuest'),
  markQuestDone: async (questId) => {
    await nothing('markQuestDone');
    markMockDone(questId, true);
  },
  unmarkQuestDone: async (questId) => {
    await nothing('unmarkQuestDone');
    markMockDone(questId, false);
  },
  handOverQuest: () => nothing('handOverQuest'),
  removeHolder: () => nothing('removeHolder'),
  writeHolderNote: () => nothing('writeHolderNote'),
  endQuest: () => nothing('endQuest'),
  acceptJoinRequest: () => nothing('acceptJoinRequest'),
  declineJoinRequest: () => nothing('declineJoinRequest'),
  // The invitations still waiting on a Quest the User leads: one to 이서연 on the 비공개 파티 with 김민준.
  listSentInvitations: (questId) =>
    answer(
      'listSentInvitations',
      () => (QUESTS.find(({ id }) => id === questId)?.leader?.id === ME.id ? SENT_INVITATIONS : []),
      [],
    ),
  cancelInvitation: () => nothing('cancelInvitation'),
  openParty: ({ title, capacity, joinPolicy, questId }) =>
    answer('openParty', () => {
      const quest = QUESTS.find(({ id }) => id === questId);
      return {
        id: `party-${questId}`,
        title,
        capacity,
        joinPolicy,
        quest: { id: questId, title: quest?.title ?? title, globalEvent: quest?.globalEvent ?? null },
        sharing: true,
        members: [{ ...ME, leader: true, visible: true }],
      };
    }),
  joinParty: () => answer('joinParty', () => MY_PARTY),
  leaveParty: () => nothing('leaveParty'),
  setPartySharing: () => nothing('setPartySharing'),
  removePartyMember: () => nothing('removePartyMember'),
  endParty: () => nothing('endParty'),
  findPlaceAt: (position) => answer('findPlaceAt', () => placeAt(position)),
};
