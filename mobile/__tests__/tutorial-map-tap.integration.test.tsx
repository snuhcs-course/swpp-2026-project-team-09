/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { apiClient } from '@/api/client';
import { pass } from './support/app';
import { mapLines } from './support/answer-map';
import { tapGround } from './support/building';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh, withoutInterestMarks } from './support/mocks';
import { openGuide } from './support/tutorial';

// A tap on the map while a 새내기 가이드 quest's guide is open (P15 tickets 53 and 55), over the mocks. While it is, the map
// is the guide's, not the everyday map, and a tap clears nothing: the route a 길찾기 drew stays. On the everyday map, a
// tap on empty map takes it away.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

// Each quest is reached through the pill, the list and its tab.
jest.setTimeout(150000);

const LINE = 'walking-route';

beforeEach(async () => {
  jest.useFakeTimers();
  jest.spyOn(apiClient, 'findPlaceAt').mockResolvedValue({ place: null, relation: 'none' });
  await startFresh();
  withoutInterestMarks();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// Partitions: a guide with the route a 길찾기 drew; the everyday map it leaves the route on.
describe('a tap on empty map', () => {
  it("clears the route of a guide's 길찾기 on the everyday map, and nothing while the guide is open", async () => {
    const user = await openGuide('lost-and-found');
    await user.press(button('길찾기'));
    await pass(1000);
    expect(mapLines()).toContain(LINE);

    await tapGround();

    expect(mapLines()).toContain(LINE);

    await user.press(button('닫기'));
    await tapGround();

    expect(mapLines()).not.toContain(LINE);
  });
});
