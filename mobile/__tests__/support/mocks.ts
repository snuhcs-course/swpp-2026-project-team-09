/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '@/api/client';
import { forgetMockSwitch } from '@/api/mock/client';
import { resetMockFriendships } from '@/api/mock/friendships';
import { resetMockInterests } from '@/api/mock/interests';
import { resetMockPlanQuests } from '@/api/mock/plan-quest';
import { resetMockPrivateZones } from '@/api/mock/private-zones';
import { resetMockTimetable } from '@/api/mock/timetable';
import { forgetMockFavorites } from '@/api/mock/global-events';
import { resetMockTutorial } from '@/api/mock/tutorial';
import { forgetVisit } from '@/navigation/map-visit';
import { forgetAskedCard } from '@/push/asked-card';
import { forgetKeptCounts } from '@/screens/main/library/room-counting';

const SETTINGS = [
  'EXPO_PUBLIC_SIGN_IN_ENDING',
  'EXPO_PUBLIC_MOCK_SLOW',
  'EXPO_PUBLIC_MOCK_FAIL',
  'EXPO_PUBLIC_MOCK_EMPTY',
  'EXPO_PUBLIC_FIRST_STATE',
  'EXPO_PUBLIC_CAMPUS_WALK',
  'EXPO_PUBLIC_MAIN_SERVER_URL',
  'EXPO_PUBLIC_SOCKET_SERVER_URL',
] as const;

// A phone that keeps nothing, an app started without development settings, the mock's friendships, classes, watched
// interests, made Quests, and Private Zones as they start.
export async function startFresh(): Promise<void> {
  resetMockFriendships();
  resetMockTimetable();
  resetMockInterests();
  resetMockPlanQuests();
  resetMockPrivateZones();
  for (const setting of SETTINGS) {
    Reflect.deleteProperty(process.env, setting);
  }
  await AsyncStorage.clear();
  forgetMockSwitch();
  forgetMockFavorites();
  resetMockTutorial();
  // The seat card's room counts are kept for a minute across cards (P01 ticket 08).
  forgetKeptCounts();
  // A card asked of the main screen and not opened, by a test that ended first.
  forgetAskedCard();
  // A visit to the map that a test left on (P06-206).
  forgetVisit();
}

// The everyday map without interest marks (P05 ticket 13), as a main server without the matches draws it: the map's
// events keep their own markers, for the tests of those markers over the mocks, whose matches would draw marks.
export function withoutInterestMarks(): void {
  jest.spyOn(apiClient, 'listInterestMatches').mockResolvedValue(null);
}

// Lets a mock's wait pass and gives its answer. Use with Jest's fake timers.
export async function answered<Answer>(asked: Promise<Answer>): Promise<Answer> {
  // A refusal is caught at once, so that it is not reported as unhandled while the timers run.
  const settled = asked.then(
    (value) => ({ value }),
    (refusal: unknown) => ({ refusal }),
  );
  await jest.runAllTimersAsync();
  const result = await settled;
  if ('refusal' in result) {
    throw result.refusal;
  }
  return result.value;
}
