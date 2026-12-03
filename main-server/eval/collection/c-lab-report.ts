/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readdirSync, readFileSync } from 'node:fs';
import { type GoldItemC, goldUnits, mayPublish } from './c-sittings.ts';
import { LAB } from './c-lab.ts';
import { expandedSittings, isRightFor, type Rate, type Steps, type SystemPost } from './score-c.ts';

// Set C's lab report (SET-C.md, "The lab"): one row per variant, and every sitting it published wrong with the cause.

export interface VariantResult {
  name: string;
  model: string;
  posts: SystemPost[];
  // Per post the Judgement was asked for.
  costs: number[];
  times: number[];
  failures: number;
}

// Why a published sitting is wrong: the post is no event, the gold has no sitting that day, or the day's sitting is
// at another time or Place, or may not be published (no Place, or a day alone).
export function wrongOf(items: GoldItemC[], posts: SystemPost[], placeIds: Map<string, string>): string[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return posts.flatMap((post) => {
    const item = byId.get(post.id);
    if (item === undefined) return [];
    const units = goldUnits(item);
    const open = new Set(units.filter((unit) => mayPublish(unit, item.isEvent, 'time-and-place')));
    return expandedSittings(post)
      .filter(({ published }) => published)
      .flatMap((sitting) => {
        const unit = [...open].find((candidate) => isRightFor(sitting, candidate, placeIds));
        if (unit !== undefined) {
          open.delete(unit);
          return [];
        }
        const day = units.filter((candidate) => candidate.day === sitting.day);
        let cause = 'no gold sitting that day';
        if (!item.isEvent) cause = 'no event';
        else if (day.some((candidate) => candidate.place === 'none' || candidate.startMinute === null))
          cause = 'the gold sitting may not be published (no Place or a day alone)';
        else if (day.some((candidate) => placeIds.get(candidate.place) !== sitting.placeId)) cause = 'another Place';
        else if (day.length > 0) cause = 'another time';
        return [`${post.id} ${sitting.start}: ${cause}`];
      });
  });
}

function share({ k, n }: Rate): string {
  return n === 0 ? '—' : `${k}/${n}`;
}

function median(values: number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted.length === 0 ? 0 : sorted[Math.floor(sorted.length / 2)];
}

interface Saved extends VariantResult {
  scores: { policy: string; groups: { group: string; steps: Steps }[] }[];
  wrong: string[];
}

function row({ name, model, scores, costs, times, failures }: Saved): string {
  const both = scores[0]?.groups.find(({ group }) => group === 'Both')?.steps;
  const snu = scores[0]?.groups[0]?.steps;
  const extra = scores[0]?.groups[1]?.steps;
  if (both === undefined || snu === undefined || extra === undefined) return '';
  const { published: p, events: e, sittings: s } = both;
  const cost = costs.reduce((sum, each) => sum + each, 0);
  return [
    name,
    model.replace('anthropic/claude-', ''),
    `${share(p.found)} (${share(snu.published.found)} · ${share(extra.published.found)})`,
    String(p.wronglyPublished),
    share(e.precision),
    share(e.recall),
    `${share(s.start)} · ${share(s.end)} · ${share(s.place)} · ${share(s.title)}`,
    share(s.found),
    `$${cost.toFixed(3)}`,
    `${(median(times) / 1000).toFixed(1)} s`,
    String(failures),
  ].join(' | ');
}

export function summaryOf(spentUsd: number): string {
  const saved = readdirSync(LAB)
    .filter((file) => file.endsWith('.result.json'))
    .toSorted()
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the lab's own files
    .map((file) => JSON.parse(readFileSync(new URL(file, LAB), 'utf8')) as Saved);
  return [
    "# Set C's lab, development part (60 posts), today's publish policy",
    '',
    `Product head ${process.env.LAB_HEAD ?? '?'}; gold \`c.gold.yaml\` at ${process.env.LAB_GOLD ?? '?'}. Spent in the last run: USD ${spentUsd.toFixed(3)}. Cost is for the 60 posts (the Judgement is asked where the rules miss); time is the median per call.`,
    '',
    '| Variant | Model | ③ Found (SNU · extra) | ③ Wrong | ① Precision | ① Recall | ② Start · end · place · title right | ② Found | Cost | Time | Failed calls |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...saved.map((each) => `| ${row(each)} |`),
    '',
    '## Wrongly published, by variant',
    '',
    ...saved.flatMap(({ name, wrong }) => [`- **${name}** (${wrong.length}): ${summarised(wrong)}`]),
    '',
  ].join('\n');
}

// "c-111 2026-09-16: no event" ×43 is written once with its count.
function summarised(wrong: string[]): string {
  const counts = new Map<string, number>();
  for (const line of wrong) {
    const [id, , ...cause] = line.split(' ');
    const key = `${id}: ${cause.join(' ')}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([key, n]) => (n === 1 ? key : `${key} ×${n}`)).join('; ') || 'none';
}
