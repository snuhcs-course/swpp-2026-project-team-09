/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { apiClient } from '@/api/client';

// How the User leaves the Quest's activated Party before leaving or removing the Quest: as every member turns it off,
// only their own sharing stops (P06 ticket 202); the main server closes the Party with a Quest removed. The room's
// 파티 나가기 and 삭제하기 use it, and so does a Quest cancelled by words (P04 ticket 24).
export async function outOfParty(inParty: boolean): Promise<void> {
  if (inParty) {
    await apiClient.leaveParty();
  }
}
