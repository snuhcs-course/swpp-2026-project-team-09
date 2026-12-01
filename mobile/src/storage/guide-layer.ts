/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { myUserId } from '@/auth/sign-in';

// Whether the 새내기 가이드's layer is on for a User whose tutorial the main server keeps `finished`, which its
// `enable` and `stop` leave so (P06 ticket 164, PR 951's review). Each User on the phone has their own; it starts off.

const KEY = 'snunow.guide-layer';

function userKey(): string | null {
  const userId = myUserId();
  return userId === '' ? null : `${KEY}:${userId}`;
}

export async function readGuideLayer(): Promise<boolean> {
  const stored = userKey();
  try {
    return stored !== null && (await AsyncStorage.getItem(stored)) === 'on';
  } catch {
    return false;
  }
}

export async function keepGuideLayer(on: boolean): Promise<void> {
  const stored = userKey();
  try {
    if (stored !== null) {
      await AsyncStorage.setItem(stored, on ? 'on' : 'off');
    }
  } catch {
    // It lasts until the app closes.
  }
}
