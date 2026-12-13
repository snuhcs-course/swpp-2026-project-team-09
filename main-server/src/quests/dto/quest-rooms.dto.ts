/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { RoomRequestStatus } from '../../generated/prisma/client.js';

// A Quest's room request and the room booked for it, as QuestDto carries them.
export interface QuestRooms {
  request: QuestRoomRequestDto | null;
  booked: string | null;
}

// A booking party's room request (P10): its status, and of the companions still in, how many consented and were asked.
export interface QuestRoomRequestDto {
  id: string;
  status: RoomRequestStatus;
  consented: number;
  asked: number;
}
