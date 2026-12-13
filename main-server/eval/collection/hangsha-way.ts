/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { generateText, Output } from 'ai';
import { z } from 'zod';
import { type Model } from '../../src/assistant/adapter.js';
import { KOREA_OFFSET } from '../../src/global-events/same-event.js';
import { type PostReading } from './reading.ts';
import {
  comparableSessions,
  type ComparableSession,
  type NewPost,
  type SessionFate,
  sessionId,
} from './same-event-step.ts';

// The other project's way, as wafflestudio/hangsha-server does it on its `develop` branch (read on 2026-12-03:
// `batch/job/CrossSourceDuplicateFilter.kt`, `batch/ai/GeminiEventParserClient.kt`, `batch/crawler/SnuNowCrawler.kt`),
// run on our readings and our model so that only the method differs. An SNU Now post whose body names extra.snu or
// 비교과 is dropped before anything else. Each other session meets the stored sessions of its day whose titles share
// enough pairs of letters (Jaccard over the set of pairs, 0.16 at the same start and 0.58 at another hour, at most
// three), and the AI drops it as a duplicate only when it answers with high confidence. Only SNU Now posts are compared,
// with the stored extra.snu ones.

const A_DAY = 24 * 60 * 60 * 1000;
const SAME_START = 0.16;
const SAME_DAY = 0.58;
const AT_MOST = 3;

const DATE = /20\d{2}[.년/-]?\s*\d{0,2}[.월/-]?\s*\d{0,2}[.일]?/gu;
const ORDINAL = /\b\d{1,2}(?:st|nd|rd|th)\b/gu;
const RECRUITMENT = /\[(?:참가자|수강생)?\s*모집\]/gu;
const GENERIC = /서울대학교|행사|개최|안내|모집/gu;

function normalised(title: string): string {
  return title
    .toLowerCase()
    .replaceAll(DATE, ' ')
    .replaceAll(ORDINAL, ' ')
    .replaceAll(RECRUITMENT, ' ')
    .replaceAll(GENERIC, ' ')
    .replaceAll(/[^\p{L}\p{N}]/gu, '');
}

function pairsOf(title: string): Set<string> {
  const letters = Array.from(normalised(title));
  return new Set(letters.slice(0, -1).map((letter, index) => `${letter}${letters[index + 1] ?? ''}`));
}

export function bigramJaccard(first: string, second: string): number {
  const [left, right] = [pairsOf(first), pairsOf(second)];
  if (left.size === 0 || right.size === 0) {
    return 0;
  }
  const shared = [...left].filter((pair) => right.has(pair)).length;
  return shared / (left.size + right.size - shared);
}

function dayOf(at: Date): number {
  return Math.floor((at.getTime() + KOREA_OFFSET) / A_DAY);
}

// What the SNU Now crawler drops before storing.
export function namesExtraSnu({ post }: PostReading): boolean {
  return (
    post.description.includes('비교과') || [post.description, ...post.links].join('\n').includes('extra.snu.ac.kr')
  );
}

export interface HangshaCandidate {
  id: string;
  session: ComparableSession;
  reading: PostReading;
}

export function hangshaCandidates({ partners }: NewPost, session: ComparableSession): HangshaCandidate[] {
  return partners
    .filter(({ reading }) => reading.post.source === 'extra_snu')
    .flatMap(({ reading, sessions }) =>
      comparableSessions(reading)
        .filter(({ number }) => sessions === null || sessions.includes(number))
        .filter(({ startsAt }) => dayOf(startsAt) === dayOf(session.startsAt))
        .map((stored) => ({ id: sessionId(reading.post.post, stored.number), session: stored, reading })),
    )
    .map((candidate) => {
      const similarity = bigramJaccard(session.title, candidate.session.title);
      const bar = candidate.session.startsAt.getTime() === session.startsAt.getTime() ? SAME_START : SAME_DAY;
      return { candidate, similarity, bar };
    })
    .filter(({ similarity, bar }) => similarity >= bar)
    .toSorted((one, other) => other.similarity - one.similarity)
    .slice(0, AT_MOST)
    .map(({ candidate }) => candidate);
}

// Their instructions, in English and in our words.
const INSTRUCTIONS = `You decide whether notices posted on different Seoul National University event sources point to the same real event.
For each currentEvent in the input, choose the one eventId among its candidates that is the same event, or return null.
A currentEvent is one session of a notice, not the whole notice: even when the body lists other sessions, compare only the session and time given.
Compare the title, the time, the organiser and the body together. The same time alone does not make a duplicate.
Different rounds of a regular seminar, different cohorts of one programme, and separate events on the same day are not duplicates.
Return confidence "high" only when the evidence is enough, such as the same core topic, speaker, round and time in other words.
If you are at all unsure, return "medium" or "low" and duplicateOfEventId null.
Give exactly one result per input, keeping its id.`;

const answerSchema = z.strictObject({
  items: z.array(
    z.strictObject({
      id: z.string(),
      duplicateOfEventId: z.string().nullable(),
      confidence: z.enum(['high', 'medium', 'low']),
      reason: z.string(),
    }),
  ),
});

export type HangshaAnswer = z.infer<typeof answerSchema>;

export interface HangshaGroup {
  id: string;
  session: ComparableSession;
  reading: PostReading;
  candidates: HangshaCandidate[];
}

function described(reading: PostReading, session: ComparableSession, eventId: string | null): object {
  return {
    ...(eventId === null ? {} : { eventId }),
    round: session.number,
    title: session.title,
    eventStart: session.startsAt.toISOString(),
    place: session.place,
    content: reading.post.description.slice(0, 2000),
  };
}

export async function askHangsha(model: Model, groups: HangshaGroup[]): Promise<HangshaAnswer> {
  const items = groups.map(({ id, session, reading, candidates }) => ({
    id,
    currentEvent: described(reading, session, null),
    candidates: candidates.map((candidate) => described(candidate.reading, candidate.session, candidate.id)),
  }));
  const { output } = await generateText({
    model,
    instructions: INSTRUCTIONS,
    messages: [{ role: 'user', content: JSON.stringify({ items }) }],
    output: Output.object({ schema: answerSchema }),
    maxRetries: 0,
    maxOutputTokens: 2048,
  });
  return output;
}

// What becomes of the post's sessions, from the answer: a session the AI calls a high-confidence duplicate of a listed
// candidate is dropped, as attached to it, unless another session of the post went to the same one.
export function hangshaFates(groups: HangshaGroup[], answer: HangshaAnswer | null): SessionFate[] {
  const chosen = new Map<string, string>();
  for (const { id, candidates } of groups) {
    const entries = answer?.items.filter((item) => item.id === id) ?? [];
    const [entry] = entries;
    if (
      entries.length === 1 &&
      entry?.confidence === 'high' &&
      entry.duplicateOfEventId !== null &&
      candidates.some((candidate) => candidate.id === entry.duplicateOfEventId)
    ) {
      chosen.set(id, entry.duplicateOfEventId);
    }
  }
  const uses = [...chosen.values()];
  return groups.map(({ id, session, candidates }) => {
    const to = chosen.get(id);
    const ids = candidates.map((candidate) => candidate.id);
    return to !== undefined && uses.filter((use) => use === to).length === 1
      ? { number: session.number, kind: 'attached', to, by: 'ai', candidates: ids }
      : { number: session.number, kind: 'own', candidates: ids };
  });
}

// One SNU Now post through their filter: its sessions with candidates asked about in one call, kept in `answers`.
export async function hangshaStep(
  newPost: NewPost,
  answers: Record<string, HangshaAnswer | null>,
  model: Model | null,
): Promise<SessionFate[]> {
  const { reading } = newPost;
  const groups: HangshaGroup[] = comparableSessions(reading).flatMap((session) => {
    const candidates = hangshaCandidates(newPost, session);
    return candidates.length === 0 ? [] : [{ id: `${session.number}`, session, reading, candidates }];
  });
  const { post } = reading.post;
  if (reading.post.source !== 'snu_events' || groups.length === 0) {
    return [];
  }
  if (!(post in answers)) {
    if (model === null) {
      throw new Error(`No kept answer for ${post}, and no model to ask`);
    }
    try {
      answers[post] = await askHangsha(model, groups);
    } catch {
      answers[post] = null;
    }
  }
  return hangshaFates(groups, answers[post] ?? null);
}
