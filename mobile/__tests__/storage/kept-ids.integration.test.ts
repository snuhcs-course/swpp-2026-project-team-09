/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { myUserId } from '@/auth/sign-in';
import { askCompanionSeeker, listCompanionSeekers } from '@/api/quest-parts/seekers';

// What the phone keeps of 찾기's mocked parts is each signed-in User's own (P06 ticket 03).

jest.mock('@/auth/sign-in', () => ({ myUserId: jest.fn<string, []>() }));

function signedInAs(userId: string): void {
  jest.mocked(myUserId).mockReturnValue(userId);
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('two Users on one phone', () => {
  it('keeps the people each asked apart', async () => {
    signedInAs('user-a');
    await askCompanionSeeker('seeker-jazz');
    signedInAs('user-b');

    const seekers = await listCompanionSeekers('mock');

    expect(seekers.filter(({ asked }) => asked)).toEqual([]);
  });

  it('reads and keeps nothing without a signed-in User', async () => {
    signedInAs('');
    await askCompanionSeeker('seeker-jazz');

    expect((await listCompanionSeekers('mock')).filter(({ asked }) => asked)).toEqual([]);
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });
});
