/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stringify } from 'yaml';
import { goldCSchema, setCSchema } from './sets-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';

// The human check of set C's gold (SET-C.md, "How this follows the course"): 30 items, 15 of each Source, drawn with the
// seed 20261203, for a person to mark 맞음 or 틀림 in about an hour, on a phone or a computer.
//   pnpm eval:collection:c-calibration make    writes labels/calibration/c-human-check.csv and .html (never over a marked sheet)
//   pnpm eval:collection:c-calibration score   reads the marked CSV, writes labels/c.human-check.yaml and prints the agreement

const DIRECTORY = new URL('labels/calibration/', import.meta.url);
const SHEET = new URL('c-human-check.csv', DIRECTORY);
const PAGE = new URL('c-human-check.html', DIRECTORY);
const RESULT = new URL('labels/c.human-check.yaml', import.meta.url);
const PER_SOURCE = 15;
const SEED = 20_261_203;
const HEADER = ['id', 'link', 'title', 'gold', 'evidence', '맞음/틀림', '메모'];
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    // oxlint-disable-next-line unicorn/prefer-math-trunc -- mulberry32 needs the 32-bit wrap of `| 0`, which Math.trunc drops
    state = (state + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffled<Entry>(items: Entry[], random: () => number): Entry[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// "2026-11-23T14:00" as "11월 23일(월) 14:00"; a day alone without the time.
function korean(time: string): string {
  if (time === 'none') return '없음';
  const day = new Date(`${time.slice(0, 10)}T00:00:00Z`);
  const date = `${day.getUTCMonth() + 1}월 ${day.getUTCDate()}일(${WEEKDAYS[day.getUTCDay()]})`;
  return time.length > 10 ? `${date} ${time.slice(11)}` : date;
}

type Item = ReturnType<typeof readCollectionFile<typeof goldCSchema>>['items'][number];

function where(place: string, placeText: string | null, online: boolean): string {
  return `${place === 'none' ? (placeText ?? '장소 없음') : place}${online ? ', 온라인 참여 가능' : ''}`;
}

function goldInKorean(item: Item): string {
  if (!item.isEvent) return '행사 아님';
  const sessions = item.sessions.map((s) => {
    const end = s.end === 'none' ? '' : `–${s.end.length > 10 ? s.end.slice(11) : korean(s.end)}`;
    const name = s.name === null || s.name === undefined ? '' : ` (${s.name})`;
    return `${korean(s.start)}${end}, ${where(s.place, s.placeText, s.online)}${name}`;
  });
  const periods = item.periods.map((p) => {
    const days = p.weekdays === 'all' ? '매일' : `매주 ${p.weekdays.join('·')}`;
    const hours = p.hours === 'none' ? '' : ` ${p.hours}`;
    return `${korean(p.from)}–${korean(p.to)} ${days}${hours}, ${where(p.place, p.placeText, p.online)}`;
  });
  return `행사: ${[...sessions, ...periods].join(' / ') || '모임 없음'}`;
}

function cell(text: string): string {
  return `"${text.replaceAll('"', '""')}"`;
}

function escaped(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function sample(): Item[] {
  const parts = readCollectionFile('set-c.yaml', setCSchema);
  const random = mulberry32(SEED);
  const ids = new Set(
    ['snu-', 'extra-'].flatMap((prefix) =>
      shuffled(
        parts.filter(({ post }) => post.startsWith(prefix)).map(({ id }) => id),
        random,
      ).slice(0, PER_SOURCE),
    ),
  );
  return readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.filter(({ id }) => ids.has(id));
}

const SCRIPT = `
const key = 'set-c-human-check';
const saved = JSON.parse(localStorage.getItem(key) || '{}');
function marks() {
  const out = {};
  for (const section of document.querySelectorAll('section')) {
    const checked = section.querySelector('input:checked');
    out[section.dataset.id] = { verdict: checked ? checked.value : '', memo: section.querySelector('textarea').value };
  }
  return out;
}
function store() { localStorage.setItem(key, JSON.stringify(marks())); }
for (const section of document.querySelectorAll('section')) {
  const mark = saved[section.dataset.id] || {};
  for (const radio of section.querySelectorAll('input')) { radio.checked = radio.value === mark.verdict; radio.onchange = store; }
  const memo = section.querySelector('textarea'); memo.value = mark.memo || ''; memo.oninput = store;
}
function csv() {
  const q = (t) => '"' + String(t).replaceAll('"', '""') + '"';
  const rows = Object.entries(marks()).map(([id, m]) => [id, '', '', '', '', m.verdict, m.memo].map(q).join(','));
  return ${JSON.stringify(HEADER.join(','))} + '\\n' + rows.join('\\n') + '\\n';
}
document.getElementById('download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' }));
  a.download = 'c-human-check.csv';
  a.click();
};
document.getElementById('copy').onclick = () => navigator.clipboard.writeText(csv());
`;

function page(rows: string[][]): string {
  const cards = rows
    .map(
      ([id, link, title, gold, evidence]) => `<section data-id="${escaped(id)}">
  <h2>${escaped(id)} · <a href="${escaped(link)}" target="_blank" rel="noreferrer">${escaped(title)}</a></h2>
  <p class="gold">${escaped(gold)}</p>
  <p class="evidence">${escaped(evidence)}</p>
  <label><input type="radio" name="${escaped(id)}" value="맞음"> 맞음</label>
  <label><input type="radio" name="${escaped(id)}" value="틀림"> 틀림</label>
  <textarea placeholder="메모 (틀림이면 무엇이 틀렸는지)"></textarea>
</section>`,
    )
    .join('\n');
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Set C 정답 확인 (30건)</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0 auto;max-width:720px;padding:12px}section{border-bottom:1px solid #ccc;padding:12px 0}h2{font-size:16px;margin:0 0 6px}.gold{font-weight:600}.evidence{color:#555;font-size:14px}label{margin-right:16px}textarea{display:block;width:100%;margin-top:6px}button{font-size:16px;padding:10px 16px;margin:12px 8px 12px 0}</style>
</head><body>
<h1>Set C 정답 확인</h1>
<p>글을 열어 읽고, 굵은 줄(정답)이 글과 맞으면 맞음, 아니면 틀림을 고릅니다. 행사인지, 각 모임의 날짜·시각·장소를 봅니다. 입력은 이 기기에 저장됩니다. 끝나면 아래 버튼으로 CSV를 받아 전달합니다.</p>
${cards}
<button id="download">CSV 받기</button><button id="copy">CSV 복사</button>
<script>${SCRIPT}</script>
</body></html>
`;
}

function make(): void {
  if (existsSync(SHEET)) {
    throw new Error('The sheet exists; a marked sheet is never written over');
  }
  const rows = sample().map((item) => [item.id, item.url, item.title, goldInKorean(item), item.evidence.join(' / ')]);
  mkdirSync(DIRECTORY, { recursive: true });
  const lines = rows.map((row) => [...row, '', ''].map((value) => cell(value)).join(','));
  writeFileSync(SHEET, `${HEADER.join(',')}\n${lines.join('\n')}\n`);
  writeFileSync(PAGE, page(rows));
  console.log(`Wrote ${rows.length} items to ${SHEET.pathname} and ${PAGE.pathname}`);
}

// The cells of a CSV line, with quoted cells that may hold commas and doubled quotes.
function cells(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted && char === '"' && line[i + 1] === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      out.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  out.push(current);
  return out;
}

function wilson(k: number, n: number): [number, number] {
  const z = 1.959_963_984_540_054;
  const p = k / n;
  const centre = p + (z * z) / (2 * n);
  const spread = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  const denominator = 1 + (z * z) / n;
  return [(centre - spread) / denominator, (centre + spread) / denominator];
}

function score(file: string | undefined): void {
  const source = file === undefined ? SHEET : new URL(file, `file://${process.cwd()}/`);
  const rows = readFileSync(source, 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => cells(line));
  const items = rows.map(([id = '', , , , , verdict = '', memo = '']) => ({
    id,
    verdict: verdict.trim(),
    memo: memo.trim(),
  }));
  const marked = items.filter(({ verdict }) => verdict === '맞음' || verdict === '틀림');
  if (marked.length === 0) {
    console.log('No item is marked yet.');
    return;
  }
  const agree = marked.filter(({ verdict }) => verdict === '맞음').length;
  const [low, high] = wilson(agree, marked.length);
  const result = {
    checkedOn: new Date().toISOString().slice(0, 10),
    sample: { seed: SEED, perSource: PER_SOURCE, items: items.length },
    agreement: { agree, marked: marked.length, share: agree / marked.length, wilson95: [low, high] },
    items: marked,
  };
  const comment = "# A person's check of a seeded sample of set C's gold, written by c-calibration-cli.ts.";
  writeFileSync(RESULT, `${comment}\n${stringify(result)}`);
  const share = (agree / marked.length).toFixed(3);
  const interval = `[${low.toFixed(2)}, ${high.toFixed(2)}]`;
  console.log(
    `Agreement: ${agree}/${marked.length} = ${share} ${interval} (Wilson 95%); ${items.length - marked.length} not marked.`,
  );
}

const [command, file] = process.argv.slice(2);
if (command === 'make') {
  make();
} else if (command === 'score') {
  score(file);
} else {
  console.log('pnpm eval:collection:c-calibration make | score [marked.csv]');
}
