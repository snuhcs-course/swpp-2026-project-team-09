/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { causeOf, type Model } from '../assistant/adapter.js';
import { ModelPort } from '../assistant/model-port.js';
import { PrismaService } from '../common/prisma.service.js';
import { Settings } from '../common/settings.js';
import {
  GlobalEventState,
  type Judgement,
  JudgementOutcome,
  type Prisma,
  SessionAttachment,
} from '../generated/prisma/client.js';
import { PlacesService } from '../places/places.service.js';
import { CLOCK, type Clock } from '../quests/clock.js';
import { type JudgedSession, type JudgementAnswer } from './judgement-answer.js';
import { type CheckContext, checkedSessions, placedSessions } from './judgement-checks.js';
import { askForJudgement, type JudgementLimits } from './judgement-model.js';
import { maskedPost } from './judgement-post.js';
import { readJudgedTime } from './judgement-time.js';
import { posterImages } from './poster-images.js';
import { agreedPosterSessions, askPosterReading, needsPosters, withPosterSessions } from './poster-reading.js';
import { namesOtherDays } from './other-days.js';
import { POST_SOURCE_NAMES, POST_SOURCES } from './post-sources.js';

// A Judgement is tried at most this many times, whatever happens to each try: a try counts when it is claimed.
export const JUDGEMENT_TRIES = 2;

export const WITH_OWN_SESSIONS = {
  sessions: {
    where: { attachedBy: SessionAttachment.own },
    orderBy: { number: 'asc' },
    include: { globalEvent: true },
  },
} satisfies Prisma.SourcePostInclude;

const WITH_SESSIONS = { judgement: true, ...WITH_OWN_SESSIONS } satisfies Prisma.SourcePostInclude;

export type PostWithOwnSessions = Prisma.SourcePostGetPayload<{ include: typeof WITH_OWN_SESSIONS }>;

// The sessions of a post a Judgement reads for: those the rules did not read, that are still Drafts as collected, and
// that do not wait for an Administrator's decision.
export function judgedDrafts({ sessions }: Pick<PostWithOwnSessions, 'sessions'>): PostWithOwnSessions['sessions'] {
  return sessions.filter(
    ({ readByRules, heldFor, globalEvent }) =>
      !readByRules && heldFor === null && globalEvent.state === GlobalEventState.draft,
  );
}

// Where each new session of a Judgement goes among the post's Drafts: those it holds are the ones to settle. A Draft a
// session of the answer already fills is not free.
export function placedOfPost(
  post: Pick<PostWithOwnSessions, 'sessions'>,
  sessions: JudgedSession[],
): Map<JudgedSession, string | null> {
  const filled = new Set(sessions.map(({ globalEventId }) => globalEventId));
  return placedSessions(
    sessions.filter(({ globalEventId }) => globalEventId === null),
    judgedDrafts(post).flatMap(({ globalEvent: { id, startsAt } }) => (filled.has(id) ? [] : [{ id, startsAt }])),
  );
}

// An Administrator's change raises a version. After one, whatever the model reads of the post could override their
// work, or repeat a session they split off by hand, so that post is never judged.
export function isChangedByAdministrator({ sessions }: Pick<PostWithOwnSessions, 'sessions'>): boolean {
  return sessions.some(({ globalEvent }) => globalEvent.version !== 1);
}

// Whether the post has a Draft a Judgement may read, or the rules read all its sessions and its text names another day.
function isJudgeable(post: Pick<PostWithOwnSessions, 'sessions'>): boolean {
  if (isChangedByAdministrator(post)) {
    return false;
  }
  const readStarts = post.sessions.flatMap(({ readByRules, globalEvent: { startsAt } }) =>
    readByRules && startsAt !== null ? [startsAt] : [],
  );
  const text = post.sessions[0]?.globalEvent.description ?? '';
  return judgedDrafts(post).length > 0 || namesOtherDays(text, readStarts);
}

// Whether the step should come back to a post for its Judgement: a try is running or was left by a server that stopped,
// or one that could not be made has a try left. Not a post no longer to be judged.
export function waitsForAJudgement(
  post: Pick<PostWithOwnSessions, 'sessions'>,
  { outcome, attempts }: Judgement,
): boolean {
  return isJudgeable(post) && (outcome === null || (outcome === JudgementOutcome.failed && attempts < JUDGEMENT_TRIES));
}

// The start kept on a session that left its own Draft.
function ownDraftStart(ownDraft: Prisma.JsonValue): Date | null {
  const { startsAt } = z.object({ startsAt: z.iso.datetime().nullable() }).parse(ownDraft);
  return startsAt === null ? null : new Date(startsAt);
}

// The starts the rules read of the post's sessions, those attached elsewhere included, by what their own Draft held.
function readStartsOf(post: PostWithOwnSessions, attached: { ownDraft: Prisma.JsonValue }[]): Date[] {
  return [
    ...post.sessions.flatMap(({ readByRules, globalEvent: { startsAt } }) =>
      readByRules && startsAt !== null ? [startsAt] : [],
    ),
    ...attached.flatMap(({ ownDraft }) => {
      const startsAt = ownDraftStart(ownDraft);
      return startsAt === null ? [] : [startsAt];
    }),
  ];
}

// Reads Drafts with the model and stores what it read. It publishes nothing and calls the model outside any transaction.
@Injectable()
export class JudgementsService {
  private readonly logger = new Logger(JudgementsService.name);
  private readonly limits: JudgementLimits;
  private readonly dayOnly: boolean;

  constructor(
    private readonly prisma: PrismaService,
    private readonly places: PlacesService,
    private readonly models: ModelPort,
    @Inject(CLOCK) private readonly clock: Clock,
    settings: ConfigService<Settings, true>,
  ) {
    this.limits = {
      timeoutMs: settings.get('JUDGEMENT_TIMEOUT_MS', { infer: true }),
      maxOutputTokens: settings.get('JUDGEMENT_MAX_OUTPUT_TOKENS', { infer: true }),
    };
    this.dayOnly = settings.get('DAY_ONLY_PUBLICATION', { infer: true });
  }

  // Judges the post of a Draft, whatever AUTOMATIC_JUDGEMENT says: the step for a later script and for the evaluation.
  // Answers with the post's stored Judgement, or null when the post is not to be judged. One call reads the whole post,
  // since its Drafts share one text.
  async judgeDraft(globalEventId: string): Promise<Judgement | null> {
    const own = await this.prisma.sourcePostSession.findFirst({
      where: { globalEventId, attachedBy: SessionAttachment.own },
    });
    if (own === null) {
      throw new NotFoundException('The Global Event has no post of its own to judge');
    }
    return this.judgePost(own.sourcePostId);
  }

  // Answers with the post's Judgement as it now is. Another server's try that is still running is left to finish.
  // The key llm.key names is read once, at the start, and the whole Judgement uses it.
  async judgePost(sourcePostId: string): Promise<Judgement | null> {
    const chosen = this.models.chosen();
    if (chosen === null) {
      throw new Error('A Judgement needs a key: the server has none by the name llm.key gives');
    }
    const post = await this.prisma.sourcePost.findUniqueOrThrow({
      where: { id: sourcePostId },
      include: WITH_SESSIONS,
    });
    if (!isJudgeable(post)) {
      return post.judgement;
    }
    const claimed = await this.claim(sourcePostId);
    if (claimed === null) {
      return this.prisma.judgement.findUnique({ where: { sourcePostId } });
    }
    return this.judge(post, claimed, chosen.model);
  }

  // Which of the posts have a try to make, so that the step can take them after those that wait for no model.
  async dueAmong(sourcePostIds: string[]): Promise<Set<string>> {
    const posts = await this.prisma.sourcePost.findMany({
      where: { id: { in: sourcePostIds } },
      include: WITH_SESSIONS,
    });
    const due = posts.filter((post) =>
      post.judgement === null ? isJudgeable(post) : waitsForAJudgement(post, post.judgement),
    );
    return new Set(due.map(({ id }) => id));
  }

  // Counts a try before the call, in one statement, so that of two servers one calls, and a server that dies during the
  // call has used its try. A claim older than the time a call may take was left by such a server. With no try left, it
  // is recorded as a Judgement that could not be made.
  private async claim(sourcePostId: string): Promise<Judgement | null> {
    const now = this.clock.now();
    const left = new Date(now.getTime() - 2 * this.limits.timeoutMs);
    await this.prisma.judgement.createMany({ data: [{ sourcePostId }], skipDuplicates: true });
    const free: Prisma.JudgementWhereInput = {
      sourcePostId,
      OR: [{ claimedAt: null }, { claimedAt: { lt: left } }],
    };
    const [claimed] = await this.prisma.judgement.updateManyAndReturn({
      where: {
        AND: [free, { OR: [{ outcome: null }, { outcome: JudgementOutcome.failed }] }],
        attempts: { lt: JUDGEMENT_TRIES },
      },
      data: { attempts: { increment: 1 }, claimedAt: now, outcome: null, failure: null },
    });
    if (claimed === undefined) {
      await this.prisma.judgement.updateMany({
        where: { ...free, outcome: null, attempts: { gte: JUDGEMENT_TRIES } },
        data: { outcome: JudgementOutcome.failed, failure: 'The server stopped during the call', claimedAt: null },
      });
    }
    return claimed ?? null;
  }

  // The model reads the post's own title where it was kept, not its first sitting's "title (1회차)".
  // Where the text gives no time or place, the sessions two readings of the post's posters agree on (P05-134). A poster
  // that cannot be fetched or read, or a reading that fails, adds nothing: the text's sessions stand.
  private async fromPosters(
    post: PostWithOwnSessions,
    answer: JudgementAnswer,
    sessions: JudgedSession[],
    context: CheckContext,
    model: Model,
  ): Promise<JudgedSession[]> {
    if (post.images.length === 0 || !needsPosters(answer)) {
      return [];
    }
    const images = await posterImages(post.images, post.address);
    if (images.length === 0) {
      return [];
    }
    try {
      const read = async (): Promise<JudgementAnswer> =>
        (await askPosterReading(model, context.post, images, context.now, this.limits)).answer;
      const [first, second] = [await read(), await read()];
      const taken = sessions.flatMap(({ start, passed }) => (passed ? (readJudgedTime(start ?? '')?.at ?? []) : []));
      return agreedPosterSessions(first, second, context, taken);
    } catch (error) {
      this.logger.warn(`The posters of Source Post ${post.id} could not be read: ${causeOf(error)}`);
      return [];
    }
  }

  private async judge(post: PostWithOwnSessions, claim: Judgement, model: Model): Promise<Judgement> {
    const now = this.clock.now();
    const event = post.sessions[0]?.globalEvent;
    const masked = maskedPost({ title: post.title ?? event?.title ?? '', text: event?.description ?? '' });
    const source = POST_SOURCE_NAMES.find((name) => name === post.source);
    if (source === undefined) {
      throw new Error(`Source ${post.source} has no settings for its posts`);
    }
    // A session the rules read may have gone to another event at an earlier try, and is no new session for this one.
    const attached = await this.prisma.sourcePostSession.findMany({
      where: { sourcePostId: post.id, readByRules: true, attachedBy: { not: SessionAttachment.own } },
    });
    let answered: Prisma.JudgementUpdateManyMutationInput;
    try {
      const { answer, modelId } = await askForJudgement(model, masked, source, now, this.limits);
      const context = {
        post: masked,
        source: POST_SOURCES[source],
        places: await this.places.list(),
        now,
        dayOnly: this.dayOnly,
        readStarts: readStartsOf(post, attached),
      };
      const text = checkedSessions(answer, context);
      const sessions = withPosterSessions(text, await this.fromPosters(post, answer, text, context, model));
      answered = {
        outcome: answer.isEvent ? JudgementOutcome.judged : JudgementOutcome.no_event,
        isEvent: answer.isEvent,
        sessions,
        modelId,
        judgedAt: now,
      };
    } catch (error) {
      const failure = causeOf(error);
      // Never the post's text or the answer.
      this.logger.warn(`The Judgement of Source Post ${post.id} could not be made: ${failure}`);
      answered = { outcome: JudgementOutcome.failed, failure, judgedAt: now };
    }
    const [stored] = await this.prisma.judgement.updateManyAndReturn({
      // A try that outlived its claim does not write over the next.
      where: { id: claim.id, attempts: claim.attempts },
      data: { ...answered, claimedAt: null },
    });
    return stored ?? claim;
  }
}
