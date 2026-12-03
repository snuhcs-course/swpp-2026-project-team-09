/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { generateText, type LanguageModelUsage, Output } from 'ai';
import { type Model } from '../assistant/adapter.js';
import { koreaNow } from '../assistant/korea-time.js';
import {
  type AnsweredSession,
  type JudgedSession,
  JUDGEMENT_CHECKS,
  type JudgementAnswer,
  judgementAnswerSchema,
  type JudgementCheck,
} from './judgement-answer.js';
import { type CheckContext, matchedPlace } from './judgement-checks.js';
import { INSTRUCTIONS, type JudgementLimits } from './judgement-model.js';
import { type JudgedPost } from './judgement-post.js';
import { isSameDay, readJudgedTime } from './judgement-time.js';

// The posters of a post whose text gives no time or place (P05-134, the user's ruling of 2026-12-03: "포스터를 읽으면
// 되잖아. 포스터가 올바르다면 올라가야지"). A value read from a picture has no line of the post to quote, so in place of
// the checks that read a quoted line, two readings asked apart must agree on the day, the time and the Place; the
// checks that need no line still apply, and the place must name one of our Places.

const POSTER_INSTRUCTIONS = `${INSTRUCTIONS}

The notice's poster images follow it. Read from them the time and place the notice's text does not give. A value read from an image has no line of the notice: quote nothing for it. A running order or programme of one gathering on one day is one session, from its first start to its last end.`;

function isComplete({ start, place }: AnsweredSession): boolean {
  return place !== null && start !== null && (readJudgedTime(start)?.clock ?? null) !== null;
}

// Whether the text's answer leaves the posters to read: the post is an event, and no session of it has both a time of
// day and a place.
export function needsPosters(answer: JudgementAnswer): boolean {
  return answer.isEvent && !answer.sessions.some((session) => isComplete(session));
}

export interface PosterReading {
  answer: JudgementAnswer;
  // What the call used, which the evaluation prices.
  usage: LanguageModelUsage;
}

// One reading of the posters. Throws as askForJudgement does.
export async function askPosterReading(
  model: Model,
  { title, text }: JudgedPost,
  images: Buffer[],
  now: Date,
  { timeoutMs, maxOutputTokens }: JudgementLimits,
): Promise<PosterReading> {
  const { output, usage } = await generateText({
    model,
    instructions: POSTER_INSTRUCTIONS,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: `Today in Korea: ${koreaNow(now)}\nTitle: ${title}\nNotice:\n${text}` },
          ...images.map((image) => ({ type: 'image' as const, image, mediaType: 'image/jpeg' })),
        ],
      },
    ],
    output: Output.object({ schema: judgementAnswerSchema }),
    maxRetries: 0,
    maxOutputTokens,
    timeout: { totalMs: timeoutMs },
    providerOptions: { openrouter: { provider: { require_parameters: true, data_collection: 'deny' } } },
  });
  return { answer: output, usage };
}

const A_DAY_MS = 24 * 60 * 60 * 1000;

function sameTime(one: string | null, other: string | null): boolean {
  const [a, b] = [one === null ? null : readJudgedTime(one), other === null ? null : readJudgedTime(other)];
  return a === null || b === null
    ? a === b
    : a.at.getTime() === b.at.getTime() && (a.clock === null) === (b.clock === null);
}

// The sessions of the first reading that the second gives too, at the same start and end and at the same one of our
// Places, each with its checks. A period read from a poster is not taken: its days have no line either.
export function agreedPosterSessions(
  first: JudgementAnswer,
  second: JudgementAnswer,
  { source, places, readStarts }: Pick<CheckContext, 'source' | 'places' | 'readStarts'>,
  taken: Date[],
): JudgedSession[] {
  return first.sessions.flatMap((session) => {
    const named = matchedPlace(session.place, source, places);
    const agrees = second.sessions.some(
      (other) =>
        sameTime(other.start, session.start) &&
        sameTime(other.end, session.end) &&
        named !== null &&
        matchedPlace(other.place, source, places)?.id === named.id,
    );
    const start = session.start === null ? null : readJudgedTime(session.start);
    const end = session.end === null ? null : readJudgedTime(session.end);
    const clock = start?.clock ?? null;
    const at = start?.at.getTime();
    // The checks that read a quoted line are answered by the second reading's agreement.
    const own: Partial<Record<JudgementCheck, boolean>> = {
      isEvent: first.isEvent && second.isEvent,
      startBeforeEnd: start !== null && (end === null || start.at < end.at),
      hasTimeOfDay: clock !== null && clock.hour * 60 + clock.minute > 0 && end?.clock !== null,
      length:
        session.period === null &&
        start !== null &&
        (end === null || (isSameDay(end, start) && end.at.getTime() - start.at.getTime() <= A_DAY_MS)),
      placeMatches: named !== null,
      newSession: ![...readStarts, ...taken].some((read) => read.getTime() === at),
    };
    const checks = JUDGEMENT_CHECKS.map((name) => ({ name, passed: own[name] ?? agrees }));
    return [
      {
        ...session,
        overPeriod: false,
        fromPoster: true,
        placeId: named?.id ?? null,
        checks,
        passed: checks.every(({ passed }) => passed),
        globalEventId: null,
      },
    ];
  });
}

// The text's sessions with the posters' added: a passing session the posters agree on takes the place of a failing
// session of the text on its day, which lacked its time of day or its place.
export function withPosterSessions(text: JudgedSession[], posters: JudgedSession[]): JudgedSession[] {
  const days = new Set(posters.filter(({ passed }) => passed).map(({ start }) => (start ?? '').slice(0, 10)));
  return [...text.filter(({ start, passed }) => passed || !days.has((start ?? '').slice(0, 10))), ...posters];
}
