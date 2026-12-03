/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GoldItemC, goldUnits, mayPublish } from './c-sittings.ts';
import { type OutputSession } from './reading.ts';
import { expandedSittings, isRightFor, type SystemPost } from './score-c.ts';

// The sittings a run could have published and did not, under today's policy, each with what the run read on its day:
// the rules' or the Judgement's sessions, published or not, and the checks they failed. A Markdown table.

function seoul(at: Date | null): string {
  return at === null ? 'none' : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 16);
}

export function missedRows(
  gold: GoldItemC[],
  posts: SystemPost[],
  outputs: Map<string, OutputSession[]>,
  placeIds: Map<string, string>,
): string[] {
  const rows: string[] = [];
  for (const item of gold) {
    const post = posts.find(({ id }) => id === item.id);
    const published = post === undefined ? [] : expandedSittings(post).filter((sitting) => sitting.published);
    for (const unit of goldUnits(item).filter((each) => mayPublish(each, item.announcesEvent, 'time-and-place'))) {
      if (published.some((sitting) => isRightFor(sitting, unit, placeIds))) {
        continue;
      }
      const read = (outputs.get(item.id) ?? []).filter(({ start }) => seoul(start).slice(0, 10) === unit.day);
      const said =
        read.length === 0
          ? 'nothing read on that day'
          : read
              .map(
                ({ via, start, placeId, failedChecks }) =>
                  `${via} ${seoul(start).slice(11)} ${placeId === placeIds.get(unit.place) ? 'place right' : `place ${placeId ?? 'none'}`} ${failedChecks.join(',') || 'passed'}`,
              )
              .join('; ');
      rows.push(`| ${item.id} | ${unit.start} | ${unit.place} | ${said} |`);
    }
  }
  return rows;
}
