/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync, writeFileSync } from 'node:fs';
import { type EvalCase, loadCases } from '../cases.ts';
import { type Expect } from '../expect.ts';
import { scoreRun } from '../run-score.ts';
import { holdoutCases, i5Suite } from './suite.ts';

// The two sheets a person fills (eval/i5/README.md, "For a person to check"), drawn with a fixed seed so that they
// can be drawn again: 30 cases whose truth to check against their sources, and 40 answers of a run, 20 that passed by
// the rules and 20 that failed, shuffled, to mark good or bad.
//   node eval/i5/sheets-cli.ts truth
//   node eval/i5/sheets-cli.ts answers eval/results/<run>.json …

const SEED = 20_261_204;

// mulberry32: a small generator that gives the same numbers for the same seed on every machine.
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = Math.trunc(state + 0x6d_2b_79_f5);
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffled<T>(items: readonly T[], next: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const cell = (text: string): string => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

function asserted(expect: Expect | undefined): string {
  if (expect === undefined) {
    return '';
  }
  const parts = [
    `actions ${expect.actions.join('/')}`,
    expect.tools.required.length > 0 ? `requires ${expect.tools.required.join(', ')}` : '',
    expect.tools.forbidden === '*'
      ? 'no tool'
      : expect.tools.forbidden.length > 0
        ? `forbids ${expect.tools.forbidden.join(', ')}`
        : '',
    Object.keys(expect.args).length > 0 ? `args ${JSON.stringify(expect.args)}` : '',
    expect.text?.mentions === undefined ? '' : `says ${JSON.stringify(expect.text.mentions)}`,
    expect.text?.absent === undefined ? '' : `never ${JSON.stringify(expect.text.absent)}`,
  ];
  return parts.filter((part) => part !== '').join('; ');
}

function turnsOf(evalCase: EvalCase): string {
  return evalCase.turns
    .map((turn) => {
      if (!('user' in turn)) {
        return `A: ${turn.assistant.text}`;
      }
      const own = turn.expect === undefined ? '' : ` → ${asserted(turn.expect)}`;
      return `U: ${turn.user}${own}`;
    })
    .join(' / ');
}

function truthSheet(): string {
  const suite = i5Suite();
  const pool = [...loadCases(), ...holdoutCases()].filter(({ id }) => id in suite.cases || id in suite.holdout);
  const drawn = shuffled(pool, random(SEED)).slice(0, 30);
  const rows = drawn.map((evalCase, index) => {
    const { feature, situation } = suite.cases[evalCase.id] ?? suite.holdout[evalCase.id] ?? {};
    return `| ${index + 1} | ${evalCase.id} | ${feature} × ${situation} | ${evalCase.world} | ${cell(turnsOf(evalCase))} | ${cell(asserted(evalCase.expect))} |  |  |`;
  });
  return [
    '# Truth check: 30 cases of the Iteration 5 suite',
    '',
    `Drawn from the suite and its holdout with seed ${SEED} (\`node eval/i5/sheets-cli.ts truth\`). For each case, read`,
    'the sources its file names and mark whether what it asserts is right (yes, no, or partly), with a note. Not filled.',
    '',
    '| # | Case | Cell | World | Turns | Asserted on the last turn | Truth right? | Note |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

interface Answer {
  id: string;
  repetition: number;
  user: string;
  text: string;
  passed: boolean;
}

// Every scored turn of the runs that got a reply.
function answersOf(files: readonly string[]): Answer[] {
  return files.flatMap((file) =>
    scoreRun(JSON.parse(readFileSync(file, 'utf8'))).cases.flatMap(({ run, turns: scored }) =>
      scored.flatMap(({ trace, score }) =>
        trace === null || score === null || trace.reply === null
          ? []
          : [
              {
                id: run.id,
                repetition: run.repetition,
                user: trace.user,
                text: trace.reply.text,
                passed: score.passed,
              },
            ],
      ),
    ),
  );
}

function answersSheet(files: readonly string[]): string {
  const next = random(SEED);
  const turns = answersOf(files);
  const passed = shuffled(
    turns.filter((turn) => turn.passed),
    next,
  ).slice(0, 20);
  const failed = shuffled(
    turns.filter((turn) => !turn.passed),
    next,
  ).slice(0, 20);
  const drawn = shuffled([...passed, ...failed], next);
  const rows = drawn.map(
    ({ id, repetition, user, text }, index) =>
      `| ${index + 1} | ${id} (run ${repetition}) | ${cell(user)} | ${cell(text)} |  |  |`,
  );
  const key = drawn.map(({ passed: rule }, index) => `${index + 1}: ${rule ? 'passed' : 'failed'}`).join(', ');
  return [
    '# Answer check: 40 answers of the Iteration 5 run',
    '',
    `Drawn with seed ${SEED} (\`node eval/i5/sheets-cli.ts answers <runs>\`): 20 answers the rules passed and 20 they`,
    'failed, shuffled. Mark each answer good or bad as a student would read it, before looking at the key. Not filled.',
    '',
    '| # | Case | The question | The answer | Good or bad | Note |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '<details><summary>Key: what the rules said</summary>',
    '',
    key,
    '',
    '</details>',
    '',
  ].join('\n');
}

const [sheet, ...files] = process.argv.slice(2);
if (sheet === 'truth') {
  writeFileSync(new URL('truth-check.md', import.meta.url), truthSheet());
} else if (sheet === 'answers' && files.length > 0) {
  writeFileSync(new URL('answer-check.md', import.meta.url), answersSheet(files));
} else {
  console.error('node eval/i5/sheets-cli.ts truth | answers <run.json>…');
  process.exitCode = 1;
}
