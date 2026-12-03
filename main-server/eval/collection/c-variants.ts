/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isReadByRules } from '../../src/global-events/collected-posts.service.js';
import { eventsCollectedSchema } from '../../src/global-events/dto/events-collected.dto.js';
import { namedPlace } from '../../src/global-events/named-place.js';
import { type PlaceDto } from '../../src/places/dto/place.dto.js';
import { type SavedPost } from './gold.ts';
import { type StoredJudgement } from './model-calls.ts';
import { type PostParsers, type ReadPost } from './read-post.ts';
import { type OutputSession, readingOf } from './reading.ts';
import { type SystemPost, type SystemSitting } from './score-c.ts';

// How each variant of set C's runs reads a post (README, Set C): every sitting it reports, whether it publishes it, and
// whether it takes the post for an event. The rules take a post when they publish a sitting of it; a Judgement says so
// itself, and the rules decide when it gave no answer.

function ofRules(post: ReadPost): SystemSitting[] {
  return post.sessions
    .filter(({ readByRules }) => readByRules)
    .map(({ startsAt, endsAt, placeId }) => ({
      start: startsAt,
      end: endsAt,
      placeId,
      overPeriod: false,
      published: true,
    }));
}

function ofOutputs(outputs: OutputSession[]): SystemSitting[] {
  return outputs.map(({ start, end, placeId, overPeriod, passed }) => ({
    start,
    end,
    placeId,
    overPeriod,
    published: passed,
  }));
}

// The system's answer still says `announcesEvent` (the Judgement's schema); the scorer reads it as the label's `isEvent`.

// The post's own title: the worker gives each session of a post with several "title (n회차)", and the read post the
// first session's.
export function ownTitle({ title, sessions }: ReadPost): string {
  const suffix = ` (${sessions[0]?.number ?? 1}회차)`;
  const base = title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
  const isEachRound = sessions.every((session) => session.title === `${base} (${session.number}회차)`);
  return sessions.length > 1 && isEachRound ? base : title;
}

function systemPost(
  id: string,
  post: ReadPost,
  sittings: SystemSitting[],
  judgement: StoredJudgement | null,
): SystemPost {
  const takenByRules = sittings.some(({ published }) => published);
  return { id, title: ownTitle(post), takenAsEvent: judgement?.answer?.announcesEvent ?? takenByRules, sittings };
}

export function rulesAlone(id: string, post: ReadPost): SystemPost {
  return systemPost(id, post, ofRules(post), null);
}

// The post as the rules read it with the Source's campus default: a place with only a building number is on Gwanak.
export function withBareNumbers(
  post: ReadPost,
  record: SavedPost,
  html: string,
  parsers: PostParsers,
  places: PlaceDto[],
): ReadPost {
  const collected =
    record.source === 'snu_events' ? parsers.snuEvents(html, record.key) : parsers.extraSnu(html, record.key);
  const [parsed] = eventsCollectedSchema.parse({
    source: record.source,
    collectedAt: record.fetchedAt.toISOString(),
    failureReason: null,
    posts: [collected],
  }).posts;
  return {
    ...post,
    sessions: post.sessions.map((session) => {
      const read = parsed?.sessions.find(({ number }) => number === session.number);
      const named = read === undefined ? null : namedPlace(read.place, places, 'gwanak');
      const byRules = read !== undefined && isReadByRules(read, named);
      return { ...session, readByRules: byRules, placeId: byRules ? (named?.id ?? null) : session.placeId };
    }),
  };
}

export function hasUnread(post: ReadPost): boolean {
  return post.sessions.some(({ readByRules }) => !readByRules);
}

// (a) and (f): the rules, and the Judgement only for a post with a session they did not read.
export function rulesThenJudgement(
  id: string,
  post: ReadPost,
  judgement: StoredJudgement,
  places: PlaceDto[],
): SystemPost {
  const asked = hasUnread(post) ? judgement : null;
  return systemPost(id, post, ofOutputs(readingOf(post, asked, places).outputs), asked);
}

function seoulDay(at: Date | null): string | null {
  return at === null ? null : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

// (b): the Judgement on every post, its sessions in place of the rules'. (c), (e): with the rules' session kept on a
// day no published session of the Judgement covers.
export function judgementFirst(
  id: string,
  post: ReadPost,
  judgement: StoredJudgement,
  places: PlaceDto[],
  keepRules: boolean,
): SystemPost {
  const unread = { ...post, sessions: post.sessions.map((session) => ({ ...session, readByRules: false })) };
  const sittings = ofOutputs(readingOf(unread, judgement, places).outputs);
  const covered = new Set(sittings.filter(({ published }) => published).map(({ start }) => seoulDay(start)));
  const kept = keepRules ? ofRules(post).filter(({ start }) => !covered.has(seoulDay(start))) : [];
  return systemPost(id, post, [...sittings, ...kept], judgement);
}
