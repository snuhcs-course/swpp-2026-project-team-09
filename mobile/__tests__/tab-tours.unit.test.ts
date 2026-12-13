/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnchorName } from '@/features/tour/script';
import {
  firstStepWanted,
  nextStepOn,
  scrollToShow,
  stepsAhead,
  TAB_TOURS,
  tabSteps,
  tabTourDue,
  TOUR_TABS,
} from '@/features/tour/tab-tours';
import { forgetSeenTabs, keepSeenSteps, readSeenSteps } from '@/storage/tab-tours';

// The tabs' own tours (P09 tickets 09 and 10): when one is due, which of its steps show, how far a screen scrolls to
// show a lit thing, and what the phone keeps.

const PARTY = new Set(tabSteps('party'));

describe('a tab’s own tour', () => {
  it('is due only after the Tour ended or was skipped, and only while a step of its tab was not seen', () => {
    const none = new Set<never>();
    expect(tabTourDue({ state: 'finished' }, none, 'party')).toBe(true);
    expect(tabTourDue({ state: 'declined' }, none, 'party')).toBe(true);
    expect(tabTourDue({ state: 'declined' }, PARTY, 'party')).toBe(false);
    expect(tabTourDue({ state: 'declined' }, PARTY, 'me')).toBe(true);
    // A step left out for its missing thing keeps the tour due.
    expect(tabTourDue({ state: 'declined' }, new Set<AnchorName>(['party.tabs', 'party.write']), 'party')).toBe(true);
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

  it('shows on a later visit only the steps not seen yet whose thing is on screen now', () => {
    const all = new Set<AnchorName>(['party.tabs', 'party.post', 'party.write']);
    const seen = new Set<AnchorName>(['party.tabs', 'party.write']);
    expect(stepsAhead('party', -1, all, seen)).toEqual([1]);
    expect(nextStepOn('party', -1, all, seen)).toBe(1);
    expect(nextStepOn('party', 1, all, seen)).toBeNull();
    // Still missing: nothing to show, and the step stays unseen.
    expect(stepsAhead('party', -1, new Set<AnchorName>(['party.tabs', 'party.write']), seen)).toEqual([]);
    // A replay from 내 정보 passes nothing seen, and shows the whole tour.
    expect(stepsAhead('party', -1, all)).toEqual([0, 1, 2]);
  });

  it('wants first the first step not seen, whose thing on screen starts the tour', () => {
    expect(firstStepWanted('party')).toBe('party.tabs');
    expect(firstStepWanted('party', new Set<AnchorName>(['party.tabs']))).toBe('party.post');
    expect(firstStepWanted('party', PARTY)).toBeNull();
  });

  it('has the design page’s steps: 파티 3, 행사 3, 오늘 3, 내 정보 4, and none for the map', () => {
    expect(TOUR_TABS.map((tab) => TAB_TOURS[tab].length)).toEqual([3, 3, 3, 4]);
  });
});

describe('how far a screen scrolls to show a lit thing', () => {
  // A screen 800 high: its title above 120, its tab bar under 680.
  const room = { top: 120, bottom: 680 };

  it('does not scroll for a thing that stands whole in the room', () => {
    expect(scrollToShow({ y: 120, height: 560 }, room)).toBe(0);
    expect(scrollToShow({ y: 300, height: 80 }, room)).toBe(0);
    expect(scrollToShow({ y: 600, height: 80 }, room)).toBe(0);
  });

  it('brings a thing under the room up only until its foot is at the room’s foot', () => {
    // The Timetable's buttons at 700–760: 80 up, to 620–680, with the Timetable still over them.
    expect(scrollToShow({ y: 700, height: 60 }, room)).toBe(80);
    expect(scrollToShow({ y: 1500, height: 100 }, room)).toBe(920);
    // Half under the room's foot.
    expect(scrollToShow({ y: 650, height: 60 }, room)).toBe(30);
  });

  it('brings a thing over the room down to the room’s top', () => {
    expect(scrollToShow({ y: 40, height: 60 }, room)).toBe(-80);
    expect(scrollToShow({ y: -300, height: 60 }, room)).toBe(-420);
  });

  it('puts the top of a thing taller than the room at the room’s top', () => {
    expect(scrollToShow({ y: 400, height: 700 }, room)).toBe(280);
    expect(scrollToShow({ y: 120, height: 700 }, room)).toBe(0);
  });
});

describe('the steps seen, kept per User', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('keeps them for one User and forgets them at a sign-out', async () => {
    await keepSeenSteps('u1', new Set<AnchorName>(['party.tabs', 'me.week']));
    expect([...(await readSeenSteps('u1'))]).toEqual(['party.tabs', 'me.week']);
    expect(await readSeenSteps('u2')).toEqual(new Set());
    await forgetSeenTabs('u1');
    expect(await readSeenSteps('u1')).toEqual(new Set());
  });

  it('reads a tab the phone kept as seen before as all of that tab’s steps', async () => {
    await AsyncStorage.setItem('snunow.tab-tours:u1', '["party","today.quests"]');
    expect([...(await readSeenSteps('u1'))]).toEqual(['party.tabs', 'party.post', 'party.write', 'today.quests']);
    expect(tabTourDue({ state: 'declined' }, await readSeenSteps('u1'), 'party')).toBe(false);
    expect(tabTourDue({ state: 'declined' }, await readSeenSteps('u1'), 'today')).toBe(true);
  });

  it('keeps nothing without a signed-in User, and reads what it does not know as nothing', async () => {
    await keepSeenSteps('', new Set<AnchorName>(['party.tabs']));
    expect(await readSeenSteps('')).toEqual(new Set());
    await AsyncStorage.setItem('snunow.tab-tours:u1', '["party.tabs","map","map.area",3]');
    expect([...(await readSeenSteps('u1'))]).toEqual(['party.tabs']);
    await AsyncStorage.setItem('snunow.tab-tours:u1', 'not json');
    expect(await readSeenSteps('u1')).toEqual(new Set());
  });
});
