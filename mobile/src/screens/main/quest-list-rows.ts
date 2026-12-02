/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QuestRoundTone, questTone } from '@/design-system';
import type { QuestRowView } from '@/features/quests/adapter';

// The rows of the main screen's Quest list: today's Quests. The 새내기 가이드's quests are not on it.

// What a row shows: the kicker in the colour of its tone, the title, the line under it, and its round.
export interface RowLook {
  id: string;
  kicker: string;
  title: string;
  meta: string;
  tone: QuestRoundTone;
  kickerColor: string;
  onPress: () => void;
}

// What a press on a row of the Quest list does, on the map and on the whole screen alike: a Class's brings the map to
// it; a booking party's whose room request is out opens that answer again (P10 ticket 13); any other Quest's brings the
// map to it and opens its card, whose 일정 보기 opens the scene and 퀘스트 보기 the room (the owner, 2026-12-03); one
// with no place on the map opens its room.
export function rowPressOf({
  kind,
  reopens,
  position,
}: Pick<QuestRowView, 'kind' | 'reopens' | 'position'>): 'class' | 'reopen' | 'card' | 'room' {
  if (kind === 'class') {
    return 'class';
  }
  if (reopens === true) {
    return 'reopen';
  }
  return position === null ? 'room' : 'card';
}

export function questRows(rows: readonly QuestRowView[], press: (row: QuestRowView) => void): RowLook[] {
  return rows.map((row) => ({
    ...row,
    kickerColor: questTone[row.tone].kicker,
    onPress: () => {
      press(row);
    },
  }));
}
