/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';

// What the phone keeps of the first-run ask to turn the Master Switch on (P06 ticket 223), for each signed-in User, on
// this phone only: `answered` once the User answered its sheet, either way, and `on` for a User whose Master Switch
// was already on, who is never asked. A sign-out leaves it, so the sheet shows once an account on a phone. Without a
// signed-in User nothing is read or kept.
export type SharingAskKept = 'answered' | 'on';

const KEY = 'snunow.sharing-ask';

// "snunow.sharing-ask:{userId}", or null without a signed-in User (an empty id).
function userKey(userId: string): string | null {
  return userId === '' ? null : `${KEY}:${userId}`;
}

export async function readSharingAsk(userId: string): Promise<SharingAskKept | null> {
  const stored = userKey(userId);
  const value = stored === null ? null : await AsyncStorage.getItem(stored);
  return value === 'answered' || value === 'on' ? value : null;
}

export async function keepSharingAsk(userId: string, kept: SharingAskKept): Promise<void> {
  const stored = userKey(userId);
  if (stored !== null) {
    await AsyncStorage.setItem(stored, kept);
  }
}
