/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-02  Opus 5.5   prompted by TaeHyun79
 * 2026-10-03  Opus 5.5   prompted by TaeHyun79
 * 2026-10-04  Opus 5.5   prompted by TaeHyun79
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CampusBoundary } from '../common/campus-boundary.js';
import { PrismaService } from '../common/prisma.service.js';
import { type Hit, type SearchCounts } from '../common/search-sql.js';
import { startOfSeoulDay } from '../common/seoul-day.js';
import { SignalsService } from '../common/signals.service.js';
import { GlobalEvent, GlobalEventState, Prisma, PublicationRoute } from '../generated/prisma/client.js';
import { QuestsService } from '../quests/quests.service.js';
import { conflict, notFound } from '../quests/refusals.js';
import { type CreateGlobalEventDto, type EditGlobalEventDto } from './dto/change-global-event.dto.js';
import {
  GlobalEventDetailDto,
  type GlobalEventWithJudgement,
  type GlobalEventWithOwnPost,
  ListedGlobalEventDto,
  ListedPublishedGlobalEventDto,
  type ListedState,
  missingFor,
  PublishedGlobalEventDto,
  toGlobalEventDetailDto,
  toListedGlobalEventDto,
  toPublishedGlobalEventDto,
  WITH_OWN_POST,
  WITH_OWN_POST_AND_JUDGEMENT,
} from './dto/global-event.dto.js';
import { type RankedSearch, rankedSearchCounts, rankedSearchHits } from './ranked-search.js';

// An event has ended once its end has passed or, without an end, once the day of its start has passed in Asia/Seoul.
export function notEnded(now: Date): Prisma.GlobalEventWhereInput {
  return { OR: [{ endsAt: { gt: now } }, { endsAt: null, startsAt: { gte: startOfSeoulDay(now) } }] };
}

// What resolveGlobalEvent and the free-time candidates ask for: the events that fall in the period [from, to) and whose
// title holds `title`, ignoring case. An event falls in the period when its span overlaps it: one without an end lasts
// until the end of its start's day, and one without a start falls in no period. Without a period, any event that has
// not ended.
export interface PublishedSearch {
  period?: { from: Date; to: Date };
  title?: string;
  // The most events answered; left out, all of them.
  take?: number;
}

function searched({ period, title }: PublishedSearch): Prisma.GlobalEventWhereInput[] {
  return [
    ...(period === undefined
      ? []
      : [
          {
            startsAt: { lt: period.to },
            OR: [{ endsAt: { gt: period.from } }, { endsAt: null, startsAt: { gte: startOfSeoulDay(period.from) } }],
          },
        ]),
    ...(title === undefined ? [] : [{ title: { contains: title, mode: 'insensitive' as const } }]),
  ];
}

// What an edit or a change of state writes besides the version.
type Change = Partial<
  Pick<
    GlobalEvent,
    'title' | 'description' | 'startsAt' | 'endsAt' | 'place' | 'latitude' | 'longitude' | 'state' | 'publishedAt'
  >
>;

const globalEventNotFound = (): NotFoundException => notFound('GLOBAL_EVENT_NOT_FOUND', 'No Global Event has this id.');

// Refuses a change from `version` to an event that does not exist, that is not in one of the states `from`, or whose
// stored version is another.
function refuseUnlessChangeable(
  stored: GlobalEventWithJudgement | null,
  from: readonly GlobalEventState[],
  version: number,
): asserts stored is GlobalEventWithJudgement {
  if (stored === null) {
    throw globalEventNotFound();
  }
  if (!from.includes(stored.state)) {
    throw conflict('GLOBAL_EVENT_STATE', `A Global Event that is ${stored.state} cannot be changed so.`, {
      state: stored.state,
    });
  }
  if (stored.version !== version) {
    throw conflict('GLOBAL_EVENT_CHANGED', 'The Global Event was changed since this version.', {
      version: stored.version,
    });
  }
}

const BY_START: Prisma.GlobalEventOrderByWithRelationInput[] = [
  { startsAt: { sort: 'asc', nulls: 'last' } },
  { title: 'asc' },
];

@Injectable()
export class GlobalEventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly signals: SignalsService,
    private readonly campusBoundary: CampusBoundary,
    private readonly quests: QuestsService,
  ) {}

  // Tells every connected app to fetch the published Global Events again. Call it once a change to them is committed.
  signalChanged(): void {
    this.signals.send('everyone', 'global-events-changed');
  }

  async listPublished(): Promise<PublishedGlobalEventDto[]> {
    return (await this.findListed(GlobalEventState.published)).map((event) => toPublishedGlobalEventDto(event));
  }

  // The User's list of Global Events: listPublished's, with what is the User's own of each event.
  async listPublishedFor(userId: string): Promise<ListedPublishedGlobalEventDto[]> {
    const [events, favorites] = await Promise.all([
      this.findListed(GlobalEventState.published),
      this.prisma.globalEventFavorite.findMany({ where: { userId }, select: { globalEventId: true } }),
    ]);
    const starred = new Set(favorites.map(({ globalEventId }) => globalEventId));
    return events.map((event) =>
      Object.assign(toPublishedGlobalEventDto(event), {
        publishedAt: event.publishedAt?.toISOString() ?? null,
        favorite: starred.has(event.id),
      }),
    );
  }

  // Stars a published event for the User, or clears the star. A repeat changes nothing. An event that is not published
  // is refused as not found, as the User's list never shows it.
  async setFavorite(userId: string, globalEventId: string, favorite: boolean): Promise<void> {
    const event = await this.prisma.globalEvent.findUnique({ where: { id: globalEventId }, select: { state: true } });
    if (event?.state !== GlobalEventState.published) {
      throw globalEventNotFound();
    }
    const data = { userId, globalEventId };
    await (favorite
      ? this.prisma.globalEventFavorite.createMany({ data: [data], skipDuplicates: true })
      : this.prisma.globalEventFavorite.deleteMany({ where: data }));
  }

  // The published events of the search that have not ended at `now`, as the User's list serves them and in its order.
  async searchPublished(search: PublishedSearch, now: Date): Promise<PublishedGlobalEventDto[]> {
    const events = await this.prisma.globalEvent.findMany({
      where: { state: GlobalEventState.published, AND: [notEnded(now), ...searched(search)] },
      orderBy: BY_START,
      take: search.take,
      include: WITH_OWN_POST,
    });
    return events.map((event) => toPublishedGlobalEventDto(event));
  }

  // The published events of searchGlobalEvents that have not ended at `now`, as the User's list serves them, each with
  // why it was found.
  async searchRanked(
    search: RankedSearch,
    now: Date,
  ): Promise<(Omit<Hit, 'id'> & { event: PublishedGlobalEventDto })[]> {
    const hits = await rankedSearchHits(this.prisma, search, now);
    const published = await this.publishedAmong(hits.map(({ id }) => id));
    return hits.flatMap(({ id, matched, window }) => {
      const event = published.find((each) => each.id === id);
      return event === undefined ? [] : [{ event, matched, window }];
    });
  }

  // How many events searchGlobalEvents finds before it is cut, by day and word.
  searchRankedCounts(search: Omit<RankedSearch, 'take'>, now: Date): Promise<SearchCounts> {
    return rankedSearchCounts(this.prisma, search, now);
  }

  // The published event of that id if it has not ended at `now`, as the User's list serves it; null otherwise.
  async publishedNotEnded(id: string, now: Date): Promise<PublishedGlobalEventDto | null> {
    const event = await this.prisma.globalEvent.findFirst({
      where: { id, state: GlobalEventState.published, AND: [notEnded(now)] },
      include: WITH_OWN_POST,
    });
    return event === null ? null : toPublishedGlobalEventDto(event);
  }

  // The events among `ids` that are published, as the User's list serves them, in the order of `ids`.
  async publishedAmong(ids: readonly string[]): Promise<PublishedGlobalEventDto[]> {
    const events = await this.prisma.globalEvent.findMany({
      where: { id: { in: [...ids] }, state: GlobalEventState.published },
      include: WITH_OWN_POST,
    });
    return ids.flatMap((id) => {
      const event = events.find((each) => each.id === id);
      return event === undefined ? [] : [toPublishedGlobalEventDto(event)];
    });
  }

  async listForAdministrators(state: ListedState): Promise<ListedGlobalEventDto[]> {
    return (await this.findListed(state)).map((event) => toListedGlobalEventDto(event));
  }

  // In any state.
  async read(id: string): Promise<GlobalEventDetailDto> {
    const event = await this.prisma.globalEvent.findUnique({ where: { id }, include: WITH_OWN_POST_AND_JUDGEMENT });
    if (event === null) {
      throw globalEventNotFound();
    }
    return toGlobalEventDetailDto(event);
  }

  async create(fields: CreateGlobalEventDto): Promise<GlobalEventDetailDto> {
    this.refuseOffCampus(fields);
    return toGlobalEventDetailDto(
      await this.prisma.globalEvent.create({ data: fields, include: WITH_OWN_POST_AND_JUDGEMENT }),
    );
  }

  // Takes the flag off, leaving the version as setting it does: Users see nothing of it.
  async acknowledge(id: string): Promise<void> {
    const { count } = await this.prisma.globalEvent.updateMany({ where: { id }, data: { needsAdministrator: false } });
    if (count === 0) {
      throw globalEventNotFound();
    }
  }

  // A Draft or a published event, which stays published.
  edit(id: string, { version, ...fields }: EditGlobalEventDto): Promise<GlobalEventDetailDto> {
    this.refuseOffCampus(fields);
    return this.change(id, version, [GlobalEventState.draft, GlobalEventState.published], fields);
  }

  // Records when it was published (`publishedAt`), which the lists give. An edit later keeps it.
  publish(id: string, version: number): Promise<GlobalEventDetailDto> {
    return this.change(id, version, [GlobalEventState.draft], {
      state: GlobalEventState.published,
      publishedAt: new Date(),
    });
  }

  discard(id: string, version: number): Promise<GlobalEventDetailDto> {
    return this.change(id, version, [GlobalEventState.draft], { state: GlobalEventState.discarded });
  }

  cancel(id: string, version: number): Promise<GlobalEventDetailDto> {
    return this.change(id, version, [GlobalEventState.published], { state: GlobalEventState.cancelled });
  }

  // Writes the change to an event in one of the states `from` and raises its version, in one statement that also
  // compares the version and the state, so that of two changes from the same version one is applied and the other
  // refused, and a change checked against a Draft is checked again when the step after a Collection published it
  // meanwhile, which leaves the version as it is. An event that stays or becomes published by this change has an
  // Administrator's route: they have looked at it. A change Users see is announced once written: to every app, and to
  // the Holders of the event's Quests when the event was published.
  private async change(
    id: string,
    version: number,
    from: readonly GlobalEventState[],
    change: Change,
  ): Promise<GlobalEventDetailDto> {
    const stored = await this.prisma.globalEvent.findUnique({ where: { id }, include: WITH_OWN_POST_AND_JUDGEMENT });
    refuseUnlessChangeable(stored, from, version);
    const changed = { ...stored, ...change };
    const timed = change.startsAt !== undefined || change.endsAt !== undefined;
    if (timed && changed.startsAt !== null && changed.endsAt !== null && changed.endsAt <= changed.startsAt) {
      throw new BadRequestException(['endsAt: The end must be after the start']);
    }
    const missing = missingFor(changed);
    if (changed.state === GlobalEventState.published && missing.length > 0) {
      throw conflict('GLOBAL_EVENT_INCOMPLETE', 'A published Global Event needs a start and a position.', { missing });
    }
    const [written] = await this.prisma.globalEvent.updateManyAndReturn({
      where: { id, version, state: stored.state },
      data: {
        ...change,
        // An Administrator's start is a time they chose (P05-130).
        ...(change.startsAt === undefined ? {} : { timeOfDayKnown: true }),
        ...(changed.state === GlobalEventState.published ? { publicationRoute: PublicationRoute.administrator } : {}),
        version: { increment: 1 },
      },
    });
    // Changed between the read and the write: checked again as it is now.
    if (written === undefined) {
      return this.change(id, version, from, change);
    }
    // A Draft no longer one is out of the same-event queue.
    if (written.state !== GlobalEventState.draft) {
      await this.prisma.sourcePostSession.updateMany({
        where: { globalEventId: id, heldFor: { not: null } },
        data: { heldFor: null },
      });
    }
    if (stored.state === GlobalEventState.published || written.state === GlobalEventState.published) {
      this.signalChanged();
    }
    if (stored.state === GlobalEventState.published) {
      this.signals.send(await this.quests.holderIdsFor(id), 'quests-changed');
    }
    return toGlobalEventDetailDto({ ...written, sessions: stored.sessions });
  }

  // A body's rule that needs the Campus Boundary, so it is checked here rather than by the body's schema.
  private refuseOffCampus({ latitude, longitude }: { latitude?: number | null; longitude?: number | null }): void {
    if (
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      !this.campusBoundary.contains({ latitude, longitude })
    ) {
      throw new BadRequestException(['latitude: The position must be inside the Campus Boundary']);
    }
  }

  // Every Draft, or the published events that have not ended.
  private findListed(state: ListedState): Promise<GlobalEventWithOwnPost[]> {
    return this.prisma.globalEvent.findMany({
      where: state === GlobalEventState.published ? { state, ...notEnded(new Date()) } : { state },
      orderBy: BY_START,
      include: WITH_OWN_POST,
    });
  }
}
