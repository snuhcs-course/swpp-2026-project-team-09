/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Estimate } from './intervals.ts';
import { type BlockField, type Measures, measures, slices } from './measures.ts';
import { FAULT_KINDS, groupBy, READS, type ReadingScore } from './metric.ts';
import { type TestPicture } from './test-set.ts';

// The results file of a metric run or of a scoring of saved answers (P06 ticket 217): the measures on all 40 pictures
// and on the 30 that show no timetable the reading was tuned on, by app and by capture, by picture, and the faults
// grouped by cause.

export const PASS_MARK = 0.9;

export interface ResultsInput {
  heading: string;
  // Lines said before anything else: what run this is, and whether it is the metric.
  preface: string[];
  setup: string[];
  scores: ReadingScore[];
  pictures: ReadonlyMap<string, TestPicture>;
  // Sections said after the pass mark, such as the failed readings.
  sections?: string[];
}

const percent = (share: number): string => (Number.isNaN(share) ? '–' : `${(share * 100).toFixed(1)}%`);

function cell({ value, low, high }: Estimate): string {
  return `${percent(value)} (${percent(low)}–${percent(high)})`;
}

function verdict(one: Measures): string {
  const share = one.fields.allRight.value;
  const side = share >= PASS_MARK ? 'at or above' : 'below';
  return `${percent(share)} of ${one.truthBlocks} truth blocks all right: ${side} the pass mark of ${percent(PASS_MARK)}`;
}

const FIELD_ROWS: [BlockField, string][] = [
  ['found', 'Blocks found (paired with a truth block)'],
  ['startsRight', 'Starts right (±5 min)'],
  ['endsRight', 'Ends right (±5 min)'],
  ['timesRight', 'Times right (start and end)'],
  ['namesRight', 'Names right'],
  ['roomsRight', 'Rooms right'],
  ['allRight', '**Blocks all right**'],
];

function table(header: string[], rows: string[][]): string[] {
  return [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((cells) => `| ${cells.join(' | ')} |`),
  ];
}

function row(label: string, one: Estimate, other: Estimate, unit: string): string[] {
  return [label, cell(one), cell(other), unit];
}

function measureRows(all: Measures, clean: Measures): string[] {
  const pictures = `pictures: ${all.pictures} / ${clean.pictures}`;
  return table(
    ['Measure', 'All 40 pictures', '30 untuned pictures', 'Counted over'],
    [
      ...FIELD_ROWS.map(([field, label]) =>
        row(label, all.fields[field], clean.fields[field], `truth blocks: ${all.truthBlocks} / ${clean.truthBlocks}`),
      ),
      row(
        'Whole timetables all right',
        all.wholeTimetables,
        clean.wholeTimetables,
        `readings: ${all.readings} / ${clean.readings}`,
      ),
      row(`pass@${READS} (a picture read whole right at least once)`, all.passAtK, clean.passAtK, pictures),
      row(`pass^${READS} (a picture read whole right every time)`, all.passHatK, clean.passHatK, pictures),
      ['Blocks invented', String(all.invented), String(clean.invented), 'blocks served that pair with no truth block'],
      [
        'Weekend blocks set aside',
        String(all.setAside),
        String(clean.setAside),
        'blocks served on a weekend column the picture shows and its truth leaves out (snutt-s09)',
      ],
    ],
  );
}

const SLICE_KEYS: readonly [string, (picture: TestPicture) => string][] = [
  ['App', (picture) => picture.app],
  ['Capture', (picture) => (picture.capture === 'shot' ? 'shot (screenshot)' : "save (the app's export)")],
];

function sliceRows(scores: readonly ReadingScore[], pictures: ReadonlyMap<string, TestPicture>): string[] {
  const sets = [
    ['all 40', scores],
    ['30 untuned', scores.filter(({ picture }) => pictures.get(picture)?.tuned === false)],
  ] as const;
  const rows = SLICE_KEYS.flatMap(([label, key]) =>
    sets.flatMap(([set, list]) =>
      slices(list, pictures, key).map(([name, one]) => [
        `${label}: ${name}`,
        set,
        String(one.pictures),
        cell(one.fields.allRight),
        cell(one.wholeTimetables),
        cell(one.passAtK),
        cell(one.passHatK),
      ]),
    ),
  );
  return table(
    ['Slice', 'Pictures of', 'N pictures', 'Blocks all right', 'Whole timetables', `pass@${READS}`, `pass^${READS}`],
    rows,
  );
}

function pictureRow(name: string, list: readonly ReadingScore[], tuned: boolean): string[] {
  const sum = (field: BlockField | 'truthBlocks' | 'invented' | 'setAside'): number =>
    list.reduce((total, one) => total + one[field], 0);
  const total = sum('truthBlocks');
  return [
    `${name}${tuned ? ' (tuned)' : ''}`,
    String(list[0]?.truthBlocks ?? 0),
    `${sum('allRight')}/${total}`,
    `${sum('found')}/${total}`,
    `${sum('timesRight')}/${total}`,
    `${sum('namesRight')}/${total}`,
    `${sum('roomsRight')}/${total}`,
    String(sum('invented')),
    String(sum('setAside')),
    `${list.filter((one) => one.whole).length}/${list.length}`,
    [...new Set(list.map((one) => one.how))].join(', '),
  ];
}

function pictureRows(scores: readonly ReadingScore[], pictures: ReadonlyMap<string, TestPicture>): string[] {
  const rows = [...groupBy(scores, ({ picture }) => picture)].map(([name, list]) =>
    pictureRow(name, list, pictures.get(name)?.tuned === true),
  );
  return table(
    [
      'Picture',
      'Blocks',
      'All right',
      'Found',
      'Times',
      'Names',
      'Rooms',
      'Invented',
      'Weekend set aside',
      'Whole readings',
      'How read',
    ],
    rows,
  );
}

function failureRows(scores: readonly ReadingScore[]): string[] {
  const faults = scores.flatMap(({ picture, n, faults: list }) =>
    list.map(({ kind, cause }) => ({ kind, cause, reading: `${picture}.${n}`, picture })),
  );
  const rows = [...groupBy(faults, ({ kind, cause }) => `${kind}: ${cause}`).values()]
    .toSorted(
      (a, b) =>
        FAULT_KINDS.indexOf(a[0]?.kind ?? 'missed') - FAULT_KINDS.indexOf(b[0]?.kind ?? 'missed') ||
        b.length - a.length,
    )
    .map((list) => [
      list[0]?.kind ?? '',
      list[0]?.cause ?? '',
      String(list.length),
      String(new Set(list.map(({ reading }) => reading)).size),
      [...new Set(list.map(({ picture }) => picture))].join(', '),
    ]);
  return table(['Fault', 'Cause', 'Blocks', 'Readings', 'Pictures'], rows);
}

function faultDetails(scores: readonly ReadingScore[]): string[] {
  return scores
    .filter(({ faults, weekend }) => faults.length + weekend.length > 0)
    .flatMap(({ picture, n, how, faults, weekend }) =>
      [`- ${picture}.${n} (${how}):`].concat(
        faults.map(({ kind, cause, detail }) => `  - ${kind} (${cause}): ${detail}`),
        weekend.map((detail) => `  - set aside (weekend): ${detail}`),
      ),
    );
}

function testFigures(pictures: ReadonlyMap<string, TestPicture>): string[] {
  const tuned = [...pictures.values()].filter((one) => one.tuned).map(({ name }) => name);
  return [
    `- The 30 untuned pictures were not used to choose any rule, prompt or check of the reading before the check run of 2026-12-03. The ten tuned pictures show timetables the reading was tuned on: ${tuned.join(', ')}.`,
    '- The check run of 2026-12-03 read all 40 pictures, and two things were changed after it was seen: the room check (P06 ticket 216, which takes off "(무선랜제공)" and keeps a room ending in a letter) with the truth\'s 65 rooms, and this scorer\'s rule that a name\'s cut mark "…" is not compared (P06 ticket 217). Rooms and names, and blocks all right through them, are therefore measured on pictures that were looked at once, on all 40 and on the 30 alike. They are not figures on unseen pictures. Blocks found, times, invented blocks and whole-picture failures were changed by nothing seen in that run.',
  ];
}

function analysis(scores: readonly ReadingScore[]): string[] {
  return [
    '## Failure analysis',
    '',
    'Every truth block not all right, and every block invented, grouped by what went wrong. A block can have more than one fault (a wrong name and a wrong room).',
    '',
    ...failureRows(scores),
    '',
    '<details><summary>Every fault, by reading</summary>',
    '',
    ...faultDetails(scores),
    '',
    '</details>',
  ];
}

export function resultsMarkdown({ heading, preface, setup, scores, pictures, sections = [] }: ResultsInput): string {
  const [all, untuned] = [
    measures(scores),
    measures(scores.filter(({ picture }) => pictures.get(picture)?.tuned === false)),
  ];
  return [
    `# ${heading}`,
    '',
    ...preface,
    '',
    '## Setup',
    '',
    ...setup,
    '',
    '## Pass mark',
    '',
    `- All 40 pictures: ${verdict(all)}.`,
    `- The 30 untuned pictures: ${verdict(untuned)}.`,
    '',
    "The pass mark, 90% of truth blocks all right over every reading of every picture, is the test set's README's, unchanged.",
    '',
    ...(sections.length === 0 ? [] : [...sections, '']),
    '## Measures',
    '',
    'Each cell is the share with its 95% interval. Shares of blocks and of readings take a percentile bootstrap that draws whole pictures with replacement (10,000 draws, a fixed seed); pass@3 and pass^3 are shares of pictures, with the Wilson score interval.',
    '',
    ...measureRows(all, untuned),
    '',
    '### By app and by capture',
    '',
    ...sliceRows(scores, pictures),
    '',
    '## Which figures are test figures',
    '',
    ...testFigures(pictures),
    '',
    '## By picture',
    '',
    ...pictureRows(scores, pictures),
    '',
    ...analysis(scores),
    '',
  ].join('\n');
}
