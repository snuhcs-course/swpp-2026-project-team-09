/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type KeptQuestDto } from '../dto/answer.dto.js';
import { defineTool, noneFound, type Tool } from '../feature.js';
import { presentLookup } from '../presented.js';
import { dateInput, noDay, outOfReach } from '../free-time/tool-parts.js';
import { type DayAnswer } from './day-lookup.js';
import { type DayLookupService } from './day.service.js';

// A day's Classes drawn on the map, for an app that draws answers: the server lists them with the Free Time and the
// walks between them, the model passes the day and writes one sentence. Course names, rooms, ids, and coordinates stay
// here.

const NONE_WORDS: Record<Extract<DayAnswer, { result: 'none' }>['reason'], (date: string) => string> = {
  'no-classes': (date) => `The User has no Class and no Quest on ${date}.`,
  'not-kept': (date) => `The User has no such Quest on ${date}.`,
  ambiguous: () => 'A ref given fits more than one Quest of the day: give the full ref, or ask the User which one.',
};

export function findDay(days: DayLookupService): Tool {
  return defineTool({
    description:
      "Lists the User's day from today to a week ahead, in order: their Classes and their Quests (each Quest with its ref, kind, title, start, end, place, the others of it and how each answered, whether the User leads it (mine), and whether they may change it (changeable)), and the app draws them on the map. Give questIds to show only those Quests. Answers result 'found' with the classes, the quests, the minutes of Free Time and of each walk between the Classes; or result 'none'.",
    input: z.object({
      date: dateInput,
      questIds: z
        .array(z.string().min(8).max(36))
        .max(10)
        .optional()
        .describe(
          'The Quests the User asks about, by their ref as findDay or [Ahead: …] gives it. Left out to show the whole day.',
        ),
    }),
    run: async ({ date, questIds }, { userId, now, capabilities, presented }) => {
      if (outOfReach(date, now)) {
        return noDay(date);
      }
      const answer = await days.find(userId, date, now, questIds);
      if (answer.result === 'none') {
        return noneFound(NONE_WORDS[answer.reason](date));
      }
      presentLookup(presented, answer.lookup);
      const offered = capabilities.has('plan-set') && changeableAsked(answer.lookup.kept, now);
      return { result: 'found', ...answer.words, ...(offered ? { note: CHANGE_OFFERED } : {}) };
    },
  });
}

// For an app that draws 바꾸기 (`plan-set`), a meeting or a meal of the asker's asked about that they may change and
// has not started (P05 ticket 17, row 14; ticket 31).
const CHANGE_OFFERED = 'The app offers 바꾸기 for this Quest: ask whether to change its time (시간을 바꿀까요?).';

const PLANNED_KINDS: ReadonlySet<string> = new Set(['meet', 'meal-lunch', 'meal-dinner']);

// `kept` is given only for Quests asked about by their ref.
const changeableAsked = (kept: readonly KeptQuestDto[] | undefined, now: Date): boolean =>
  (kept ?? []).some(
    ({ kind, changeable, startAt }) => PLANNED_KINDS.has(kind) && changeable && new Date(startAt) > now,
  );

// The rules of a day drawn on the map, a fragment of the chat's system prompt for an app that draws answers.
export const DAY_RULES = `A day is drawn on the map: the server lists the User's Classes and Quests of a day in order at their places, with the Free Time and the walks between the Classes, and the app draws them.

- When the User asks what they have on a day (오늘 뭐 있지?, 오늘 수업 뭐 있어?, 내일 일정 알려 줘), call findDay with the day: today when they name none. Do not call getMyDay for it.
- The same holds for any question about their own Classes or Free Time of a day: when or where a Class is, which comes next, when the day's Classes end, when they are free (공강). Call findDay for that day even when [Ahead: …] or an earlier reply already holds the answer, and even inside a message that asks for more, such as a day and then a plan in its Free Time: never answer it from those lines in words alone, and never with getMyDay, which only feeds other tools.
- When they ask about something already set (민수랑 약속 몇 시였지?, 점심 어디서 먹기로 했지?, 과외 몇 시였지?), find it in [Ahead: …] or an earlier findDay, and call findDay with its day and its ref as questIds. Answer from what it returns: never plan a new one for a question about what is set. When several Quests fit and the User meant one, say which they are and ask.
- The app draws them with their times and places, and writes the Free Time and the walks itself. Your reply is one sentence, such as "오늘 수업 3개와 약속 1개가 있어요." or "민수와는 내일 14:00 SK경영관 앞에서 만나요." Name only the people of the Quest asked about. Do not list everything, and do not call showOnMap for them.
- When the User asks about their 파티's 일정 (내 파티 일정 알려줘, 우리 파티 언제 만나?), their 파티 are the Quests in [Ahead: …] that others hold or are invited to, and the 파티 [In a 파티: …] names, which they are in now. With a ref and its next step, call findDay with the step's day and the refs as questIds when the day is within a week, and otherwise say its day and time. When findDay answers none for that ref, as for a 파티 whose step is its Global Event's, say the step's day, time and place from [In a 파티: …], never that no such Quest is. With its name alone, the User does not hold its Quest: say its name only, and that its time is in the 파티's room. Say that no 파티 is set only when neither names one, never planning or searching one.
- When findDay answers none, say that nothing is set that day, or that no such Quest is.`;
