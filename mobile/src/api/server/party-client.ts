/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ApiClient } from '@/api/client';
import type { RecruitingQuest } from '@/api/party-types';
import { field, isNothing, listOf } from './answers';
import { isQuest } from './quest-answers';
import { isMyJoinRequest, isMyJoinRequests, isNextSubQuest, isQuestRemovals, isQuestSummary } from './waiting-answers';
import { call } from './http';

// The operations of the 파티 tab, each from its route of the main server.

export function isRecruitingQuest(value: unknown): value is RecruitingQuest {
  const steps = field(value, 'steps');
  return (
    isQuestSummary(value) &&
    isNextSubQuest(field(value, 'nextSubQuest')) &&
    (steps === undefined || (Array.isArray(steps) && steps.every((step) => isNextSubQuest(step))))
  );
}

function path(...parts: string[]): string {
  return parts.map((part) => `/${encodeURIComponent(part)}`).join('');
}

type PartyClient = Pick<
  ApiClient,
  | 'listRecruitingQuests'
  | 'joinQuest'
  | 'askToJoinQuest'
  | 'listMyJoinRequests'
  | 'listQuestRemovals'
  | 'withdrawJoinRequest'
  | 'makeQuest'
  | 'attendGlobalEvent'
  | 'changeQuest'
  | 'inviteToQuest'
  | 'acceptInvitation'
  | 'declineInvitation'
>;

export const partyClient: PartyClient = {
  listRecruitingQuests: ({ board, globalEventId } = {}) =>
    call('GET', '/quests/recruiting', listOf(isRecruitingQuest), {
      query: { ...(board === undefined ? {} : { board }), ...(globalEventId === undefined ? {} : { globalEventId }) },
    }),
  joinQuest: (questId) => call('POST', path('quests', questId, 'join'), isQuest),
  askToJoinQuest: async (questId) => {
    await call('POST', '/quest-join-requests', isMyJoinRequest, { body: { questId } });
  },
  listMyJoinRequests: () => call('GET', '/quest-join-requests', isMyJoinRequests),
  listQuestRemovals: () => call('GET', '/quest-removals', isQuestRemovals),
  withdrawJoinRequest: async (requestId) => {
    await call('POST', path('quest-join-requests', requestId, 'withdraw'), isNothing);
  },
  makeQuest: (making, idempotencyKey) =>
    call('POST', '/quests/own', isQuest, { body: making, headers: { 'Idempotency-Key': idempotencyKey } }),
  attendGlobalEvent: (globalEventId, title, alone = false) =>
    call('POST', '/quests', isQuest, {
      body: { globalEventId, ...(title === undefined ? {} : { title }), ...(alone ? { takenAlone: true } : {}) },
    }),
  changeQuest: (questId, change) => call('PATCH', path('quests', questId), isQuest, { body: change }),
  inviteToQuest: async (questId, userId) => {
    await call('POST', path('quests', questId, 'invitations'), isNothing, { body: { userId } });
  },
  acceptInvitation: (invitationId) => call('POST', path('quest-invitations', invitationId, 'accept'), isQuest),
  declineInvitation: async (invitationId) => {
    await call('POST', path('quest-invitations', invitationId, 'decline'), isNothing);
  },
};
