/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnchorName } from '@/features/tour/script';
import { nextStepOn, TAB_TOURS, tabTourDue, TOUR_TABS } from '@/features/tour/tab-tours';
import { forgetSeenTabs, keepSeenTabs, readSeenTabs } from '@/storage/tab-tours';

// The tabs' own tours (P09 ticket 09): when one is due, which of its steps show, and what the phone keeps.

describe('a tab’s own tour', () => {
  it('is due only after the Tour ended or was skipped, and only while its tab was not seen', () => {
    const none = new Set<never>();
    expect(tabTourDue({ state: 'finished' }, none, 'party')).toBe(true);
    expect(tabTourDue({ state: 'declined' }, none, 'party')).toBe(true);
    expect(tabTourDue({ state: 'declined' }, new Set(['party'] as const), 'party')).toBe(false);
    expect(tabTourDue({ state: 'declined' }, new Set(['party'] as const), 'me')).toBe(true);
    expect(tabTourDue({ state: 'offered' }, none, 'party')).toBe(false);
    expect(tabTourDue({ state: 'running', chapter: 1 }, none, 'party')).toBe(false);
    expect(tabTourDue(null, none, 'party')).toBe(false);
    expect(tabTourDue(undefined, none, 'party')).toBe(false);
    expect(tabTourDue({ state: 'finished' }, undefined, 'party')).toBe(false);
  });

  it('goes to the next step whose thing is on screen, leaving out the others, and to none at the end', () => {
    const on = new Set<AnchorName>(['today.quests', 'today.library']);
    expect(nextStepOn('today', -1, on)).toBe(1);
    expect(nextStepOn('today', 1, on)).toBe(2);
    expect(nextStepOn('today', 2, on)).toBeNull();
    expect(nextStepOn('today', -1, new Set())).toBeNull();
    // A thing that came while the tour ran is lit when its turn comes.
    expect(nextStepOn('today', 0, new Set<AnchorName>(['today.waiting', 'today.library']))).toBe(2);
  });

  it('has the design page’s steps: 파티 3, 행사 3, 오늘 3, 내 정보 4, and none for the map', () => {
    expect(TOUR_TABS.map((tab) => TAB_TOURS[tab].length)).toEqual([3, 3, 3, 4]);
  });
});

describe('the tabs seen, kept per User', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('keeps them for one User and forgets them at a sign-out', async () => {
    await keepSeenTabs('u1', new Set(['party', 'me']));
    expect([...(await readSeenTabs('u1'))]).toEqual(['party', 'me']);
    expect(await readSeenTabs('u2')).toEqual(new Set());
    await forgetSeenTabs('u1');
    expect(await readSeenTabs('u1')).toEqual(new Set());
  });

  it('keeps nothing without a signed-in User, and reads what it does not know as nothing', async () => {
    await keepSeenTabs('', new Set(['party']));
    expect(await readSeenTabs('')).toEqual(new Set());
    await AsyncStorage.setItem('snunow.tab-tours:u1', '["party","map",3]');
    expect([...(await readSeenTabs('u1'))]).toEqual(['party']);
    await AsyncStorage.setItem('snunow.tab-tours:u1', 'not json');
    expect(await readSeenTabs('u1')).toEqual(new Set());
  });
});
