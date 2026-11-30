/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INVITATION_CARD } from '@/api/mock/data/invitation-card';
import type { QuestInvitation } from '@/api/waiting-types';

// The invitation as the list of received invitations gives it: the stored card's own id, Quest, and time.
export const RECEIVED: QuestInvitation = {
  id: INVITATION_CARD.id,
  quest: INVITATION_CARD.quest,
  sentAt: INVITATION_CARD.sentAt,
  nextSubQuest: null,
  invitedBy: INVITATION_CARD.quest.leader,
};
