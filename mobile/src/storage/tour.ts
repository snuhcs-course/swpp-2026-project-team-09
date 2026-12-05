/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { myUserId } from '@/auth/sign-in';
import type { TourKept } from '@/features/tour/rules';

// What the phone keeps of the Tour (P09) for each signed-in User, on this phone only: offered after Onboarding here,
// running with the chapter reached, finished or declined. Without a signed-in User nothing is read or kept.

const KEY = 'snunow.tour';

// "snunow.tour:{userId}", or null without a signed-in User.
function userKey(): string | null {
  const userId = myUserId();
  return userId === '' ? null : `${KEY}:${userId}`;
}

function keptOf(value: unknown): TourKept | null {
  if (typeof value !== 'object' || value === null || !('state' in value)) {
    return null;
  }
  const { state } = value;
  if (state === 'offered' || state === 'finished' || state === 'declined') {
    return { state };
  }
  if (state === 'running' && 'chapter' in value && typeof value.chapter === 'number') {
    return { state, chapter: value.chapter };
  }
  return null;
}

export async function readTour(): Promise<TourKept | null> {
  const stored = userKey();
  const value = stored === null ? null : await AsyncStorage.getItem(stored);
  if (value === null) {
    return null;
  }
  try {
    return keptOf(JSON.parse(value));
  } catch {
    return null;
  }
}

export async function keepTour(kept: TourKept): Promise<void> {
  const stored = userKey();
  if (stored !== null) {
    await AsyncStorage.setItem(stored, JSON.stringify(kept));
  }
}

// At the end of Onboarding on this phone: the start sheet waits.
export function offerTour(): Promise<void> {
  return keepTour({ state: 'offered' });
}
