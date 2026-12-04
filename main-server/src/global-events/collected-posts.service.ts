/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CollectionService } from '../collection/collection.service.js';
import { PrismaService } from '../common/prisma.service.js';
import { type Prisma, SessionAttachment } from '../generated/prisma/client.js';
import { PlaceDto } from '../places/dto/place.dto.js';
import { PlacesService } from '../places/places.service.js';
import { type CollectedPost, type CollectedSession, type EventsCollectedMessage } from './dto/events-collected.dto.js';
import { choosesParticipants } from './chosen-participants.js';
import { type StoredEventPostsDto, type StoredEventPostsQuestion } from './dto/stored-event-posts.dto.js';
import { namedPlace } from './named-place.js';
import { POST_SOURCES, type PostSource } from './post-sources.js';
import { sittingTitles } from './sitting-titles.js';

const A_DAY_MS = 24 * 60 * 60 * 1000;

// The body's time line gave a time of day and the place names one Place. The header's date is often the application
// period. A session over more than 24 hours is no sitting within one day: the Judgement reads on which days it is held.
// A day alone is left to the Judgement too, even with DAY_ONLY_PUBLICATION, since the post may give its time elsewhere.
export function isReadByRules(session: CollectedSession, named: PlaceDto | null): boolean {
  const { start, end } = session;
  const withinADay = end === null || start === null || end.at.getTime() - start.at.getTime() <= A_DAY_MS;
  return session.readFrom === 'body' && start?.hasTimeOfDay === true && withinADay && named !== null;
}

// The Place a session's place names, on the Source's campus unless it names another, as a Judgement reads it: "21동
// 113호" is Gwanak's 21동. A post that says its participants are chosen (`chosen`, from `postChoosesParticipants`) is left
// to the Judgement whatever its sessions.
export function ruleReading(
  source: PostSource,
  session: CollectedSession,
  places: PlaceDto[],
  chosen: boolean,
): { named: PlaceDto | null; readByRules: boolean } {
  const named = namedPlace(session.place, places, POST_SOURCES[source].campusDefault);
  return { named, readByRules: !chosen && isReadByRules(session, named) };
}

export function postChoosesParticipants({ title, description }: { title: string; description: string }): boolean {
  return choosesParticipants(`${title}\n${description}`);
}

// Every session is stored as a Draft: PublicationStepService publishes after the Collection's answer.
function toDraft(
  id: string,
  title: string,
  { description }: CollectedPost,
  { start, end, place }: CollectedSession,
  named: PlaceDto | null,
): Prisma.GlobalEventCreateManyInput {
  return {
    id,
    title,
    description,
    startsAt: start?.at ?? null,
    endsAt: end?.at ?? null,
    timeOfDayKnown: start?.hasTimeOfDay ?? true,
    place,
    latitude: named?.latitude ?? null,
    longitude: named?.longitude ?? null,
  };
}

interface SessionToStore {
  post: CollectedPost;
  session: CollectedSession;
  sourcePostId: string;
  title: string;
  globalEventId: string;
  named: PlaceDto | null;
  readByRules: boolean;
}

// Each session of the posts just stored, by the stored post's id, with its title, its event's id and what the rules
// read of it.
function toStore(
  source: PostSource,
  posts: CollectedPost[],
  stored: Map<string, string>,
  places: PlaceDto[],
): SessionToStore[] {
  return posts.flatMap((post) => {
    const sourcePostId = stored.get(post.key);
    const titles = sittingTitles(
      post.title,
      post.sessions.map(({ name, start }) => ({ name: name ?? null, start: start?.at ?? null })),
    );
    const chosen = postChoosesParticipants(post);
    return sourcePostId === undefined
      ? []
      : post.sessions.map((session, index) => ({
          post,
          session,
          sourcePostId,
          title: titles[index] ?? post.title,
          globalEventId: randomUUID(),
          ...ruleReading(source, session, places, chosen),
        }));
  });
}

@Injectable()
export class CollectedPostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly collection: CollectionService,
    private readonly places: PlacesService,
  ) {}

  // Stores each new post with its sessions. A post already stored is left as it is and its events too, in whatever
  // state, so that an Administrator's edits stay and a discarded post does not come back.
  // A Collection that stopped early is recorded as failed, with the posts it read, so that the two are stored together.
  async store({ source, collectedAt, failureReason, skippedPosts, posts }: EventsCollectedMessage): Promise<void> {
    const places = await this.places.list();
    await this.prisma.$transaction(async (tx) => {
      if (failureReason === null) {
        await this.collection.recordSuccess(tx, source, new Date(collectedAt));
      } else {
        await this.collection.recordFailure(source, new Date(collectedAt), failureReason, tx);
      }
      if (skippedPosts !== undefined) {
        await this.collection.recordSkippedPosts(tx, source, skippedPosts);
      }
      const created = await tx.sourcePost.createManyAndReturn({
        data: posts.map(({ key, address, title, links }) => ({ source, key, address, title, links })),
        skipDuplicates: true,
        select: { id: true, key: true },
      });
      const stored = new Map(created.map(({ id, key }) => [key, id]));
      const sessions = toStore(source, posts, stored, places);
      await tx.globalEvent.createMany({
        data: sessions.map(({ globalEventId, title, post, session, named }) =>
          toDraft(globalEventId, title, post, session, named),
        ),
      });
      await tx.sourcePostSession.createMany({
        data: sessions.map(({ sourcePostId, session, globalEventId, readByRules }) => ({
          sourcePostId,
          number: session.number,
          name: session.name ?? null,
          globalEventId,
          attachedBy: SessionAttachment.own,
          readByRules,
          timeStated: session.start !== null && session.readFrom !== 'header',
        })),
      });
    });
  }

  // In the order asked.
  async storedPosts({ source, keys }: StoredEventPostsQuestion): Promise<StoredEventPostsDto> {
    const stored = await this.prisma.sourcePost.findMany({
      where: { source, key: { in: keys } },
      select: { key: true },
    });
    const storedKeys = new Set(stored.map(({ key }) => key));
    return { keys: keys.filter((key) => storedKeys.has(key)) };
  }
}
