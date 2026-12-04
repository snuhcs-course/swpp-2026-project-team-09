/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 16: why variant (a) of the experiments missed each sitting it could have published, from the saved
// answers, no model call. Run with missed.vitest.config.ts from main-server; writes the rows to SET_C_OUT.
import { readFileSync, writeFileSync } from 'node:fs';
import { labelledPlaces, savedPage, savedPosts } from '../../../../../main-server/eval/collection/gold.ts';
import { type StoredJudgement } from '../../../../../main-server/eval/collection/model-calls.ts';
import { readPost, workerParsers } from '../../../../../main-server/eval/collection/read-post.ts';
import { readingOf } from '../../../../../main-server/eval/collection/reading.ts';
import {
  type GoldUnit,
  goldUnits,
  isRightFor,
  mayPublish,
  type SystemSession,
} from '../../../../../main-server/eval/collection/score-c.ts';
import { LABEL_FILES, readCollectionFile } from '../../../../../main-server/eval/collection/sets.ts';
import { goldCSchema, setCSchema } from '../../../../../main-server/eval/collection/sets-c.ts';

const RUN = new URL('../../../../../main-server/eval/results/collection-c-experiments/', import.meta.url);
const seoul = (at: Date): { day: string; minute: number } => {
  const local = new Date(at.getTime() + 9 * 3600 * 1000);
  return { day: local.toISOString().slice(0, 10), minute: local.getUTCHours() * 60 + local.getUTCMinutes() };
};

it('explains the sittings variant (a) missed', async () => {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const placeIds = new Map(places.map(({ label, id }) => [label, id]));
  const saved = savedPosts();
  const gold = new Map(readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.map((item) => [item.id, item]));
  const base = JSON.parse(readFileSync(new URL('base.json', RUN), 'utf8')) as Record<string, { judgement: StoredJudgement }>;
  const results = JSON.parse(readFileSync(new URL('results.json', RUN), 'utf8')) as {
    results: { variant: string; sessions: (SystemSession & { startsAt: string | null })[] }[];
  };
  const published = (results.results.find(({ variant }) => variant === 'a')?.sessions ?? []).map((s) => ({
    ...s,
    startsAt: s.startsAt === null ? null : new Date(s.startsAt),
  }));
  const rows = [];
  for (const { id, post: name, part } of readCollectionFile('set-c.yaml', setCSchema)) {
    if (part !== 'development') continue;
    const item = gold.get(id);
    const record = saved.get(name);
    if (item === undefined || record === undefined) continue;
    const open = new Set<GoldUnit>(goldUnits(item).filter((unit) => mayPublish(unit, item.announcesEvent, 'time-and-place')));
    for (const session of published.filter((s) => s.id === id)) {
      const unit = [...open].find((candidate) => isRightFor(session, candidate, placeIds));
      if (unit !== undefined) open.delete(unit);
    }
    if (open.size === 0) continue;
    const post = readPost(record, savedPage(name), parsers, places);
    const judged = post.sessions.some(({ readByRules }) => !readByRules);
    const judgement = base[name]?.judgement ?? null;
    const outputs = judged && judgement !== null ? readingOf(post, judgement, places).outputs.filter(({ via }) => via === 'judgement') : [];
    const answered = judgement?.answer?.sessions ?? [];
    for (const unit of open) {
      const sameDay = outputs.filter(({ start }) => start !== null && seoul(start).day >= (unit.day ?? '') && seoul(start).day <= (unit.lastDay ?? ''));
      rows.push({
        id,
        unit: `${unit.key} ${unit.day} ${unit.startMinute === null ? '' : `${Math.floor(unit.startMinute / 60)}:${String(unit.startMinute % 60).padStart(2, '0')}`} ${unit.place}`,
        kind: unit.kind,
        judged,
        answeredSessions: answered.length,
        announces: judgement?.answer?.announcesEvent ?? null,
        rulesRead: post.sessions.filter(({ readByRules }) => readByRules).length,
        posterNote: (item.note ?? '').startsWith('poster: read'),
        sameDay: sameDay.map(({ start, placeId, place, passed, failedChecks, overPeriod }) => ({
          start: start === null ? null : seoul(start),
          place,
          placeLabel: places.find((p) => p.id === placeId)?.label ?? null,
          passed,
          overPeriod,
          failedChecks,
        })),
      });
    }
  }
  writeFileSync(String(process.env.SET_C_OUT), JSON.stringify(rows, null, 1));
});
