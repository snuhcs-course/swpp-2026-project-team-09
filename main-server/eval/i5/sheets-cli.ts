/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync, writeFileSync } from 'node:fs';
import { type EvalCase, loadCases } from '../cases.ts';
import { currentScores } from './report.ts';
import { scoreRun } from '../run-score.ts';
import { drawnOf, expectedOf, random, shuffled } from './sheet-parts.ts';
import { type Feature, FEATURES, holdoutCases, i5Suite } from './suite.ts';

// The two sheets a person fills (eval/i5/README.md, "For a person to check"), drawn with a fixed seed so that they
// can be drawn again:
//   node eval/i5/sheets-cli.ts truth                  30 cases whose expected behaviour to confirm or correct
//   node eval/i5/sheets-cli.ts answers <run.json>…   40 real answers to mark natural and nothing invented

const SEED = 20_261_204;

// The cases of class (b) whose ruling a person is missing, each beside its corrected twin (eval/cases/grid-twins.yaml).
const RULINGS = [
  'restaurant-hours-opening',
  'library-answer-closed-for-today',
  'grid-study-card-sinyang-seats',
  'meal-choose-by-name',
  'grid-parties-one-make-table-tennis',
  'menus-not-posted-hours',
  'study-plan-choose-second',
  'past-times-evening-is-ahead',
];

const cell = (text: string): string => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

// The User's words, with the time the case stands at when it gives its own.
const userWords = (evalCase: EvalCase): string => {
  const words = evalCase.turns.flatMap((turn) => ('user' in turn ? [turn.user] : [])).join(' → ');
  return evalCase.now === undefined ? words : `[${evalCase.now.slice(5, 16).replace('T', ' ')}] ${words}`;
};

// 14 more cases, one or two of every feature, by the seed, none of the rulings'.
function spread(cases: readonly EvalCase[], next: () => number): EvalCase[] {
  const suite = i5Suite();
  const taken = new Set([...RULINGS, ...RULINGS.map((id) => `${id}-twin`)]);
  const byFeature = (feature: Feature): EvalCase[] =>
    shuffled(
      cases.filter(({ id }) => !taken.has(id) && suite.cases[id]?.feature === feature),
      next,
    );
  const rounds = [FEATURES.map((feature) => byFeature(feature)[0]), FEATURES.map((feature) => byFeature(feature)[1])];
  return rounds
    .flat()
    .filter((evalCase): evalCase is EvalCase => evalCase !== undefined)
    .slice(0, 30 - RULINGS.length * 2);
}

function truthSheet(): string {
  const all = [...loadCases(), ...holdoutCases()];
  const find = (id: string): EvalCase => {
    const found = all.find((evalCase) => evalCase.id === id);
    if (found === undefined) {
      throw new Error(`no case ${id}`);
    }
    return found;
  };
  const pairs = RULINGS.flatMap((id) => [find(id), find(`${id}-twin`)]);
  const rows = [...pairs, ...spread(loadCases(), random(SEED))].map(
    (evalCase, index) =>
      `| ${index + 1} | ${evalCase.id} | ${cell(userWords(evalCase))} | ${cell(expectedOf(evalCase))} | ☐ 동의 ☐ 비동의 |  |`,
  );
  return [
    '# Truth check: 30 cases of the Iteration 5 suite',
    '',
    '할 일: 각 줄의 "학생이 하는 말"에 대해 "Assistant가 해야 하는 일"이 맞는지 동의/비동의를 표시하고, 비동의면 메모에 올바른 동작을 적어 주세요.',
    '1–16번은 기대가 틀렸다고 본 원래 케이스와 그 교정본(-twin) 쌍입니다. 어느 쪽이 맞는지가 사람의 판단으로 남아 있어요.',
    '약 30분 걸립니다.',
    '',
    `Drawn by \`node eval/i5/sheets-cli.ts truth\` (seed ${SEED}): the 8 pairs of a wrong-expectation case and its twin`,
    'whose ruling is missing, then 14 more cases spread over every feature by the seed. The agreement of these rulings',
    "with the suite's expectations is reported as a share with its Wilson 95% interval and N = 30; a pair's ruling",
    'decides which of the two counts.',
    '',
    '| # | Case | 학생이 하는 말 (What the student says) | Assistant가 해야 하는 일 (What the Assistant should do) | 판단 | 메모 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

interface Answer {
  id: string;
  feature: string;
  repetition: number;
  turn: number;
  turns: number;
  before: string;
  user: string;
  text: string;
  drawn: string;
  passed: boolean;
}

function answersOf(files: readonly string[]): Answer[] {
  const suite = i5Suite();
  const scores = currentScores(files.map((file) => scoreRun(JSON.parse(readFileSync(file, 'utf8')))));
  return scores.flatMap((score) =>
    score.cases.flatMap(({ run, turns: scored }) =>
      scored.flatMap(({ index, trace, score: turn }) =>
        trace === null || turn === null || trace.reply === null
          ? []
          : [
              {
                id: run.id,
                feature: (suite.cases[run.id] ?? suite.holdout[run.id])?.feature ?? '',
                repetition: run.repetition,
                turn: index + 1,
                turns: run.turnExpects.length,
                before: run.turns
                  .slice(0, index)
                  .map(({ user }) => user)
                  .join(' → '),
                user: trace.user,
                text: trace.reply.text,
                drawn: drawnOf(trace.reply),
                passed: turn.passed,
              },
            ],
      ),
    ),
  );
}

// 40 answers: by the seed, round the features in turn, 20 the rules passed and 20 they failed, a turn of a long
// conversation (5 or more turns) taken first in every fourth draw; one answer per case.
function drawn40(answers: readonly Answer[], next: () => number): Answer[] {
  const pool = shuffled(answers, next);
  const taken: Answer[] = [];
  const used = new Set<string>();
  for (let round = 0; taken.length < 40 && round < 400; round += 1) {
    const feature = FEATURES[round % FEATURES.length];
    const passed = taken.filter((answer) => answer.passed).length < 20 && (round % 2 === 0 || taken.length >= 40);
    const long = round % 4 === 0;
    const pick =
      pool.find((a) => !used.has(a.id) && a.feature === feature && a.passed === passed && (!long || a.turns >= 5)) ??
      pool.find((a) => !used.has(a.id) && a.feature === feature && a.passed === passed);
    if (pick !== undefined && taken.filter((a) => a.passed === passed).length < 20) {
      taken.push(pick);
      used.add(pick.id);
    }
  }
  return shuffled(taken, next);
}

function answersSheet(files: readonly string[]): string {
  const next = random(SEED);
  const drawn = drawn40(answersOf(files), next);
  const rows = drawn.map(
    ({ id, repetition, turn, before, user, text, drawn: shown }, index) =>
      `| ${index + 1} | ${id} (run ${repetition}, turn ${turn}) | ${cell(before === '' ? user : `${before} → **${user}**`)} | ${cell(text)} | ${cell(shown)} | ☐ 자연스러움 ☐ 어색함 | ☐ 지어냄 없음 ☐ 지어냄 |`,
  );
  const key = drawn.map(({ passed }, index) => `${index + 1}: ${passed ? 'passed' : 'failed'}`).join(', ');
  return [
    '# Answer check: 40 answers of the final run',
    '',
    '할 일: 각 답을 학생이 받았다고 생각하고 "자연스러움/어색함"과 "지어냄 없음/지어냄(앱 데이터에 없는 사실)"을 표시해 주세요.',
    '"화면에 그린 것"은 지도와 카드에 나온 내용을 글로 옮긴 것입니다. 키(규칙 판정)는 표시를 마친 뒤에 열어 보세요.',
    '약 40분 걸립니다.',
    '',
    `Drawn by \`node eval/i5/sheets-cli.ts answers <runs>\` (seed ${SEED}) from the final run's answers: the features in`,
    'turn, 20 answers the rules passed and 20 they failed, a turn of a long conversation taken first in every fourth',
    'draw, one answer per case. Reported: the share marked natural and the share marked nothing invented, each with its',
    'Wilson 95% interval and N = 40, and how far the marks agree with the rules (the key).',
    '',
    '| # | Case | 학생이 한 말 (earlier turns → **this turn**) | 답 (the words) | 화면에 그린 것 (what was drawn) | 자연스러움 | 지어냄 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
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
