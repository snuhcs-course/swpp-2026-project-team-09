/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaDate, koreaNextDay } from '@/korea-time';
import { type QuestRowView, UNTIMED } from './adapter';

// A group of the Quest list on the whole screen, under its header.
export interface QuestGroup {
  title: string;
  rows: QuestRowView[];
}

// The groups of the `MainQuests` frame by the days from today to a Quest's start, the last day of each first, and
// last "시간 미정", the Quests whose time is not set (P06 ticket 42). Above today, "지난 일정": a Quest whose next step
// started on an earlier day and has no end still ahead (`pastDay`), as one without an end stays until its owner removes
// it; one going on now stays under today (P06 ticket 87). Their rows keep the list's order, the oldest first. Ended
// Quests are left out.
export function toQuestGroups(rows: readonly QuestRowView[], now: Date): QuestGroup[] {
  const tomorrow = koreaNextDay(now);
  const groups = [
    { upTo: 0, title: `오늘 · ${koreaDate(now)}` },
    { upTo: 1, title: `내일 · ${koreaDate(tomorrow)}` },
    { upTo: 4, title: '이번 주' },
    { upTo: 11, title: '다음 주' },
    { upTo: Number.POSITIVE_INFINITY, title: '그 이후' },
  ];
  const shown = rows.filter(({ ended, pastDay }) => !ended && !pastDay);
  const past = { title: '지난 일정', rows: rows.filter(({ ended, pastDay }) => !ended && pastDay) };
  const byDay = groups.map(({ upTo, title }, index) => {
    const from = index === 0 ? Number.NEGATIVE_INFINITY : (groups[index - 1]?.upTo ?? 0) + 1;
    return {
      title,
      rows: shown.filter(({ daysAway }) => daysAway !== null && daysAway >= from && daysAway <= upTo),
    };
  });
  const untimed = { title: UNTIMED, rows: shown.filter(({ daysAway }) => daysAway === null) };
  return [past, ...byDay, untimed].filter((group) => group.rows.length > 0);
}
