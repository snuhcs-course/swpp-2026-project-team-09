/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Rate, type Steps } from './score-c.ts';

// Set C's three steps as Markdown tables, one row for each label, with Wilson's 95% intervals.

export function wilson({ k, n }: Rate): [number, number] {
  if (n === 0) {
    return [0, 1];
  }
  const z = 1.959_963_984_540_054;
  const p = k / n;
  const centre = p + (z * z) / (2 * n);
  const spread = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  const denominator = 1 + (z * z) / n;
  return [(centre - spread) / denominator, (centre + spread) / denominator];
}

function rate(value: Rate): string {
  const [low, high] = wilson(value);
  return value.n === 0 ? '0/0' : `${value.k}/${value.n} [${low.toFixed(2)}, ${high.toFixed(2)}]`;
}

export function stepTables(rows: { label: string; steps: Steps }[]): string {
  const events = rows.map(
    ({ label, steps: { events: e } }) =>
      `| ${label} | ${e.found} | ${e.missed} | ${e.wronglyTaken} | ${e.rightlyLeft} | ${rate(e.recall)} | ${rate(e.precision)} |`,
  );
  const sittings = rows.map(
    ({ label, steps: { sittings: s } }) =>
      `| ${label} | ${rate(s.found)} | ${rate(s.start)} | ${rate(s.end)} | ${rate(s.place)} | ${rate(s.title)} | ${s.invented} | ${rate(s.everyRight)} |`,
  );
  const published = rows.map(
    ({ label, steps: { published: p } }) =>
      `| ${label} | ${rate(p.right)} | ${rate(p.found)} | ${p.missed} | ${p.wronglyPublished} |`,
  );
  return [
    '① Is it an event (per post)',
    '',
    '| | Found | Missed | Wrongly taken | Rightly left | Recall | Precision |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...events,
    '',
    '② The sittings (of the posts that announce an event; start, end, place and title among those found)',
    '',
    '| | Found | Start right | End right | Place right | Title right | Invented | Posts with every sitting right |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...sittings,
    '',
    '③ What the app publishes',
    '',
    '| | Published right | Found | Missed | Wrongly published |',
    '| --- | --- | --- | --- | --- |',
    ...published,
    '',
    ...rows.map(({ label, steps: { published: p } }) => {
      const list = p.offCampus.length === 0 ? '' : `: ${p.offCampus.join('; ')}`;
      return `Off Gwanak among the wrongly published, ${label}: ${p.offCampus.length}${list}`;
    }),
  ].join('\n');
}
