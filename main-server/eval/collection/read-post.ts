/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventsCollectedSchema } from '../../src/global-events/dto/events-collected.dto.js';
import { postChoosesParticipants, ruleReading } from '../../src/global-events/collected-posts.service.js';
import { sittingTitles } from '../../src/global-events/sitting-titles.js';
import { type PlaceDto } from '../../src/places/dto/place.dto.js';
import { type SavedPost } from './gold.ts';

// A saved page as the main server would store it: what the worker's parser reads of it, through the message's own schema,
// and which of its sessions the rules read.

// DAY_ONLY_PUBLICATION=on reads as a server with that setting would (P05-130).
export const DAY_ONLY = process.env.DAY_ONLY_PUBLICATION === 'on';

export interface ReadSession {
  number: number;
  // Its name on the Source, as extra.snu's 강좌명.
  name: string | null;
  title: string;
  startsAt: Date | null;
  endsAt: Date | null;
  place: string | null;
  placeId: string | null;
  readByRules: boolean;
}

export interface ReadPost {
  post: string;
  source: SavedPost['source'];
  key: string;
  now: Date;
  // The post's own title, which a Judgement reads and the sittings' titles are made from.
  title: string;
  description: string;
  links: string[];
  sessions: ReadSession[];
}

// The worker's parsers, passed in: main-server's CI has no worker dependencies, and only a real run reads a page.
export interface PostParsers {
  // Each answers with the worker's collected post, which the schema here checks.
  snuEvents: (html: string, key: string) => unknown;
  extraSnu: (html: string, key: string) => unknown;
}

interface EventPostFields {
  sourceUrl: string;
  title: string;
  description: string;
  links: string[];
  start: string | null;
  end: string | null;
  readFrom: string | null;
  place: string | null;
}

interface WorkerEventParser {
  parseEventPage: (html: string, postNumber: number) => EventPostFields;
}

interface WorkerExtraSnuParser {
  parseExtraSnuPage: (html: string, key: string) => unknown;
}

async function workerModule<Module>(path: string): Promise<Module> {
  // A path Vite and tsc leave alone, since the worker is another package with its own dependencies.
  const address = new URL(`../../../worker-server/src/event/${path}`, import.meta.url).href;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion, no-inline-comments -- the schema below checks what its functions answer, and Vite reads this comment where it stands
  return (await import(/* @vite-ignore */ address)) as Module;
}

// The worker's parsers as they are at this commit. An events list post has one session, as the worker's collector makes it.
export async function workerParsers(): Promise<PostParsers> {
  const { parseEventPage } = await workerModule<WorkerEventParser>('event-page.parser.ts');
  const { parseExtraSnuPage } = await workerModule<WorkerExtraSnuParser>('extra-snu-page.parser.ts');
  return {
    snuEvents: (html, key) => {
      const { sourceUrl, title, description, links, start, end, readFrom, place } = parseEventPage(html, Number(key));
      return {
        key,
        address: sourceUrl,
        title,
        description,
        links,
        sessions: [{ number: 1, start, end, readFrom, place }],
      };
    },
    extraSnu: parseExtraSnuPage,
  };
}

// `rulesBefore` reads as the rules did before a post that says its participants are chosen was left to the Judgement.
export function readPost(
  saved: SavedPost,
  html: string,
  parsers: PostParsers,
  places: PlaceDto[],
  rulesBefore = false,
): ReadPost {
  const collected =
    saved.source === 'snu_events' ? parsers.snuEvents(html, saved.key) : parsers.extraSnu(html, saved.key);
  const [post] = eventsCollectedSchema.parse({
    source: saved.source,
    collectedAt: saved.fetchedAt.toISOString(),
    failureReason: null,
    posts: [collected],
  }).posts;
  if (post === undefined) {
    throw new Error(`${saved.post} was read as no post`);
  }
  const titles = sittingTitles(
    post.title,
    post.sessions.map(({ name, start }) => ({ name: name ?? null, start: start?.at ?? null })),
  );
  const chosen = !rulesBefore && postChoosesParticipants(post);
  const sessions = post.sessions.map((session, index) => {
    const { named, readByRules } = ruleReading(saved.source, session, places, chosen);
    return {
      number: session.number,
      name: session.name ?? null,
      title: titles[index] ?? post.title,
      startsAt: session.start?.at ?? null,
      endsAt: session.end?.at ?? null,
      place: session.place,
      placeId: named?.id ?? null,
      readByRules,
    };
  });
  return {
    post: saved.post,
    source: saved.source,
    key: saved.key,
    now: saved.fetchedAt,
    title: post.title,
    description: post.description,
    links: post.links,
    sessions,
  };
}
