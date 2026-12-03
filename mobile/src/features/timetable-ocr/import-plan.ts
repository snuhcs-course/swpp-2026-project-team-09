/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ClassSave } from '@/api/types';
import { checkedClasses } from '@/features/timetable/version-checks';
import { newVersionName } from '@/features/timetable/version-parts';
import { classSaves, compareTimes, type ReadClass } from './classes';
import type { Reading } from './server-reading';

// What an import makes of a reading (P13 spec, "Importing"): the classes the main server takes, at most 15, the first
// by day and start, and the new version's name.

export const MOST_IMPORTED = 15;
const NAME_LENGTH = 20;

export interface ImportPlan {
  name: string;
  classes: ClassSave[];
  // More than 15 classes were left after the main server's rules, and only the first 15 are kept.
  cut: boolean;
  // How many classes the main server's rules left, before the cut to 15.
  found: number;
  // Blocks the reading left out, and classes and times that break the main server's rules.
  leftOut: number;
}

function byFirstTime(one: ReadClass, other: ReadClass): number {
  const [first] = one.times.toSorted(compareTimes);
  const [second] = other.times.toSorted(compareTimes);
  if (first === undefined || second === undefined) {
    return Number(first === undefined) - Number(second === undefined);
  }
  return compareTimes(first, second);
}

// The plan for a reading, or null when it holds no class. Without a title, the versions' `names` give `새 시간표 N`. The
// main server's rules are checked class by class before the cut to 15, so that a class they refuse leaves room for a
// later one.
export function importPlan(reading: Reading, names: readonly string[]): ImportPlan | null {
  if (reading.kind === 'none' || reading.classes.length === 0) {
    return null;
  }
  const valid: ClassSave[] = [];
  let leftOut = reading.leftOut.length;
  for (const save of classSaves(reading.classes.toSorted(byFirstTime))) {
    const checked = checkedClasses([save]);
    valid.push(...checked.classes);
    leftOut += checked.dropped.classes + checked.dropped.times;
  }
  if (valid.length === 0) {
    return null;
  }
  const named = reading.title?.trim().slice(0, NAME_LENGTH) ?? '';
  return {
    name: named === '' ? newVersionName(names) : named,
    classes: valid.slice(0, MOST_IMPORTED),
    cut: valid.length > MOST_IMPORTED,
    found: valid.length,
    leftOut,
  };
}
