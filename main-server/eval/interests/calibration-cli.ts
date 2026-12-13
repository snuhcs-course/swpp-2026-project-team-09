/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { agreementOf, cellsOf, type Verdict } from './score.ts';
import { FILES, freeWords, goldSchema, readInterestsFile, topicNames } from './sets.ts';

// `pnpm eval:interests:calibration`: how far a person's ticks on the calibration sheet agree with the agents' gold
// (README.md, Calibrating the agents' labels). It reads the files only and calls no model.

const VERDICTS = ['fits', 'does not fit', 'unclear'] as const;

const sheetSchema = z.strictObject({
  seed: z.number(),
  cells: z.array(
    z.strictObject({
      cell: z.number(),
      item: z.string(),
      interest: z.string(),
      meaning: z.string(),
      text: z.string(),
      person: z.enum(VERDICTS).nullable(),
    }),
  ),
});

const interests = [...topicNames(), ...freeWords()];
const gold = cellsOf(
  {
    labeller: 'claude-agents',
    labelledOn: '2026-12-03',
    items: [
      ...readInterestsFile(FILES.eventsGold, goldSchema).items,
      ...readInterestsFile(FILES.partiesGold, goldSchema).items,
    ],
  },
  interests,
);
const { cells } = readInterestsFile('calibration/sheet.yaml', sheetSchema);
const ticked = cells.flatMap(({ item, interest, person }) => {
  const agents = gold.get(item)?.get(interest);
  if (agents === undefined) {
    throw new Error(`The gold has no ${interest} for ${item}`);
  }
  return person === null ? [] : [{ item, interest, person, agents }];
});

const share = (value: number | null): string => (value === null ? 'n/a' : value.toFixed(2));
const pairs = (only: Verdict | null): [Verdict, Verdict][] =>
  ticked.filter(({ agents }) => only === null || agents === only).map(({ person, agents }) => [person, agents]);

console.log(`Ticked ${ticked.length} of ${cells.length} cells.`);
for (const [label, only] of [
  ['All cells', null],
  ['Cells the agents call fits', 'fits'],
  ['Cells the agents call does not fit', 'does not fit'],
] as const) {
  const { n, observed, kappa } = agreementOf(pairs(only));
  console.log(`${label}: N=${n}, agree ${share(n === 0 ? null : observed)}, kappa ${share(kappa)}`);
}
for (const { item, interest, person, agents } of ticked.filter((cell) => cell.person !== cell.agents)) {
  console.log(`  ${item} ${interest}: person ${person}, agents ${agents}`);
}
