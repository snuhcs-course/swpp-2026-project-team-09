/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { isTourTab, type TourTab } from '@/features/tour/tab-tours';

// The tabs whose own tour (P09 ticket 09) the signed-in User has seen, kept on this phone only, per User.

const KEY = 'snunow.tab-tours';

function userKey(userId: string): string | null {
  return userId === '' ? null : `${KEY}:${userId}`;
}

export async function readSeenTabs(userId: string): Promise<ReadonlySet<TourTab>> {
  const stored = userKey(userId);
  const value = stored === null ? null : await AsyncStorage.getItem(stored);
  if (value === null) {
    return new Set();
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return new Set(Array.isArray(parsed) ? parsed.filter((each: unknown) => isTourTab(each)) : []);
  } catch {
    return new Set();
  }
}

export async function keepSeenTabs(userId: string, seen: ReadonlySet<TourTab>): Promise<void> {
  const stored = userKey(userId);
  if (stored !== null) {
    await AsyncStorage.setItem(stored, JSON.stringify([...seen]));
  }
}

// At a sign-out, with the Tour's own record.
export async function forgetSeenTabs(userId: string): Promise<void> {
  const stored = userKey(userId);
  if (stored !== null) {
    await AsyncStorage.removeItem(stored);
  }
}
