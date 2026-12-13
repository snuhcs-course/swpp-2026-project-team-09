/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { clusteredShare, type Estimate, wilson } from './intervals.ts';
import { type Counts, groupBy, READS, type ReadingScore } from './metric.ts';
import { type TestPicture } from './test-set.ts';

// The measures of the timetable reading's metric (P06 ticket 217), counted over a run's scored readings.

export type BlockField = keyof Counts;

export interface Measures {
  pictures: number;
  readings: number;
  truthBlocks: number;
  fields: Record<BlockField, Estimate>;
  wholeTimetables: Estimate;
  passAtK: Estimate;
  passHatK: Estimate;
  invented: number;
  setAside: number;
}

const total = (list: readonly ReadingScore[], field: BlockField | 'truthBlocks' | 'invented' | 'setAside'): number =>
  list.reduce((sum, one) => sum + one[field], 0);

export function measures(scores: readonly ReadingScore[], k = READS): Measures {
  const groups = [...groupBy(scores, ({ picture }) => picture).values()];
  const share = (field: BlockField): Estimate =>
    clusteredShare(groups.map((list) => ({ numerator: total(list, field), denominator: total(list, 'truthBlocks') })));
  const passes = groups.map((list) => list.filter(({ whole }) => whole).length);
  return {
    pictures: groups.length,
    readings: scores.length,
    truthBlocks: total(scores, 'truthBlocks'),
    fields: {
      found: share('found'),
      startsRight: share('startsRight'),
      endsRight: share('endsRight'),
      timesRight: share('timesRight'),
      namesRight: share('namesRight'),
      roomsRight: share('roomsRight'),
      allRight: share('allRight'),
    },
    wholeTimetables: clusteredShare(
      groups.map((list, index) => ({ numerator: passes[index] ?? 0, denominator: list.length })),
    ),
    passAtK: wilson(passes.filter((count) => count >= 1).length, groups.length),
    passHatK: wilson(
      groups.filter((list, index) => list.length >= k && passes[index] === list.length).length,
      groups.length,
    ),
    invented: total(scores, 'invented'),
    setAside: total(scores, 'setAside'),
  };
}

export function slices(
  scores: readonly ReadingScore[],
  pictures: ReadonlyMap<string, TestPicture>,
  key: (picture: TestPicture) => string,
): [string, Measures][] {
  const grouped = groupBy(scores, (one) => {
    const picture = pictures.get(one.picture);
    return picture === undefined ? '?' : key(picture);
  });
  return [...grouped].toSorted(([a], [b]) => a.localeCompare(b)).map(([name, list]) => [name, measures(list)]);
}
