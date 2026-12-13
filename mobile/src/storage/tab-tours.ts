/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnchorName } from '@/features/tour/script';
import { isTabStep, isTourTab, tabSteps } from '@/features/tour/tab-tours';

// The steps of the tabs' own tours (P09 ticket 09) the signed-in User has seen, kept on this phone only, per User: a
// list of the things they light. Until ticket 10 the phone kept the tabs seen: a tab's name in the list reads as all
// of its steps.

const KEY = 'snunow.tab-tours';

function userKey(userId: string): string | null {
  return userId === '' ? null : `${KEY}:${userId}`;
}

function stepsOf(kept: unknown): readonly AnchorName[] {
  if (isTourTab(kept)) {
    return tabSteps(kept);
  }
  return isTabStep(kept) ? [kept] : [];
}

export async function readSeenSteps(userId: string): Promise<ReadonlySet<AnchorName>> {
  const stored = userKey(userId);
  const value = stored === null ? null : await AsyncStorage.getItem(stored);
  if (value === null) {
    return new Set();
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return new Set(Array.isArray(parsed) ? parsed.flatMap((each: unknown) => stepsOf(each)) : []);
  } catch {
    return new Set();
  }
}

export async function keepSeenSteps(userId: string, seen: ReadonlySet<AnchorName>): Promise<void> {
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
