/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { formOf } from '@/features/party/making';
import { settingsMissing } from '@/screens/room/settings-sheet';
import { quest } from '../support/room-sources';

// The room's 파티 설정 sheet (P06 ticket 90, PR 843's review): it waits for a text and a board only when it turns a
// 비공개 Quest 공개. A 공개 파티 the main server keeps without a text still changes its 인원.

describe('what 파티 설정 waits for', () => {
  it('a 공개 파티 without a text, its 인원 raised → nothing', () => {
    const open = quest({ joinPolicy: 'open', description: '' });
    expect(settingsMissing(open, { ...formOf(open, null), capacity: 5 })).toEqual([]);
  });

  it('a 비공개 파티 without a text or a board, turned 공개 → both', () => {
    const closed = quest({ joinPolicy: 'closed', description: '', board: null });
    const shown = { ...formOf(closed, null), visibility: 'public' as const, capacity: 4 };
    expect(settingsMissing(closed, shown).toSorted()).toEqual(['board', 'description']);
  });

  it('a 비공개 파티 kept 비공개 → nothing', () => {
    const closed = quest({ joinPolicy: 'closed', description: '', board: null });
    expect(settingsMissing(closed, formOf(closed, null))).toEqual([]);
  });
});
