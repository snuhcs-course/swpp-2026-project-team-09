/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { KeptNotification } from '@/api/waiting-types';
import { countedKept } from '@/features/notifications/adapter';

// What 오늘's number counts of the kept Notifications (P06 ticket 182): the unread ones whose time has come, but not
// the record of a new friendship, which tells what happened and asks nothing (the owner, 2026-12-02: "3번은 안세도 돼").

const NOW = new Date('2026-10-01T13:40:00+09:00');

function kept(id: string, kind: string, read: boolean): KeptNotification {
  return { id, kind, title: id, line: '', at: '2026-10-01T13:37:00+09:00', url: '/main', read };
}

describe("오늘's count of the kept Notifications", () => {
  it('counts the unread ones but not the record of a new friendship', () => {
    const list = [kept('a', 'accepted', false), kept('b', 'friends-made', false), kept('c', 'declined', true)];

    expect(countedKept(list, NOW).map(({ id }) => id)).toEqual(['a']);
  });
});
