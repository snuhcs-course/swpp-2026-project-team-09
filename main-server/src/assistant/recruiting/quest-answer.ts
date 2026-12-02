/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type RecruitingQuestDto } from '../../quests/dto/quest.dto.js';
import {
  type AnswerLine,
  type AnswerReply,
  type DroppedPlace,
  type NewQuestInput,
  type Plan,
  type QuestsInput,
} from '../dto/answer.dto.js';
import { chipsOf, leaveByWords, partOf, plain } from '../events/event-answer.js';
import { type Way } from '../events/event-fit.js';
import { bandOf, byWord, EventNaming, itemWord, type NamingArgs, sceneOf } from '../events/event-scene.js';
import { clockOf } from '../free-time/free-time.js';
import { withListedCandidates } from '../listed-candidates.js';
import { withAnd, withSubject } from '../gathering/answer-words.js';
import { clockWithDay, koreaTime } from '../korea-time.js';
import { type QuestDrop, type QuestDropReason, type QuestPlan, type QuestPlanning } from './quest-fit.js';

// The words of the recruiting Quests the asker could join: what the app draws and writes for each plan. Nothing here is
// sent to the model.

export interface QuestAnswerArgs extends NamingArgs {
  input: QuestsInput;
  planning: QuestPlanning;
  // Each Quest as the recruiting list gives it, by its id.
  listed: ReadonlyMap<string, RecruitingQuestDto>;
  // The Global Event of the input, published and not ended, and the day a new 파티 for it is planned on.
  event?: { title: string; date: string };
  // The asker holds a Shared Quest for the input's Global Event: its other 파티 are left out, and a new one is refused.
  inEventParty?: true;
}

type Naming = EventNaming<QuestAnswerArgs>;

// A way there, and when to set out on it.
export const setOutWords = (from: string, to: string, way: Way, leaveAt: Date): string =>
  `${from}에서 ${to}까지 ${byWord(way)} ${way.minutes}분, ${clockOf(leaveAt)}에 나서요`;

// Where and when, and when to set out; with a Friend among the Holders, who is there.
function linesOf({ event, start, leaveAt, quest }: QuestPlan, naming: Naming): AnswerLine[] {
  const where = { text: `${clockWithDay(start, naming.args.now)} ${naming.eventWords(event)}`, strong: true };
  if (quest.friendNames.length > 0) {
    return [[where, { text: ' 파티에', strong: false }], plain(`${withSubject(quest.friendNames.join(', '))} 있어요`)];
  }
  return [[where, ...(leaveAt === null ? [] : [{ text: ` · ${clockOf(leaveAt)}에 나서요`, strong: false }])]];
}

// The way there and when to set out, the way on, and why the asker leaves when the next item cuts the stay.
function basisOf({ event, origin, there, leaveAt, next, leaveBy, end }: QuestPlan, naming: Naming): string[] {
  const words = naming.eventWords(event);
  const lines: string[] = [];
  if (origin !== null && there !== null && leaveAt !== null && there.minutes > 0) {
    lines.push(setOutWords(naming.placeLabel(origin.placeId), words, there, leaveAt));
  }
  const nextPlaceId = next?.item.placeId ?? null;
  if (next !== null && next.way !== null && nextPlaceId !== null && next.way.minutes > 0) {
    lines.push(`${words}에서 ${naming.placeLabel(nextPlaceId)}까지 ${byWord(next.way)} ${next.way.minutes}분`);
  }
  if (next !== null && leaveBy !== null && leaveBy.getTime() === end.getTime()) {
    lines.push(leaveByWords(next.item, leaveBy));
  }
  return lines;
}

function planOf(plan: QuestPlan, naming: Naming): Plan {
  const { quest, event, start, end, stayMinutes } = plan;
  const listed = naming.args.listed.get(quest.id);
  if (listed === undefined) {
    throw new Error(`No listed Quest ${quest.id}`);
  }
  return {
    id: quest.id,
    title: quest.title,
    place: naming.eventPoint(event),
    startAt: koreaTime(start),
    endAt: koreaTime(end),
    togetherMinutes: stayMinutes,
    meeting: null,
    parts: [partOf(plan, naming)],
    subQuests: [],
    lines: linesOf(plan, naming),
    basis: basisOf(plan, naming),
    scene: sceneOf(plan, naming),
    band: bandOf(plan, naming),
    quest: listed,
    friendNames: quest.friendNames,
  };
}

// The 파티's time with its day when it is not today's, so that a clash with another day's item never reads as today's.
function reasonOf(reason: QuestDropReason, start: Date, now: Date): string {
  const clock = clockWithDay(start, now);
  if (reason.kind === 'full') {
    return `${clock} 파티 · 자리가 다 찼어요`;
  }
  if (reason.kind === 'started') {
    return `${clock} 파티 · 이미 시작했어요`;
  }
  if (reason.kind === 'busy') {
    return `${clock} 파티 · ${clockOf(reason.item.start)} ${withAnd(itemWord(reason.item))} 겹쳐요`;
  }
  return reason.kind === 'late'
    ? `${clock} 파티는 ${clockOf(reason.arriveAt)}에야 도착해요`
    : `${clock} 파티 · ${reason.minutes}분밖에 못 있어요`;
}

function droppedOf({ quest, event, reason }: QuestDrop, naming: Naming): DroppedPlace {
  return {
    place: naming.eventPoint(event),
    reason: reasonOf(reason, event.start, naming.args.now),
    title: quest.title,
  };
}

// The search found none that fit, of the activity asked for when there is one, or none of those it found can be
// reached in time.
// An event's 파티 none of which was found at all are "같이 갈 파티가 없어요", not "in time".
function noneWords(
  { globalEventId, questIds, activity }: QuestsInput,
  dropped: QuestPlanning['dropped'],
  listed: number,
): string {
  if (dropped.length > 0 && dropped.every(({ reason }) => reason.kind === 'full')) {
    return '자리가 남은 파티가 없어요';
  }
  // None listed at all; one listed but never judged (no step at a Place ahead, no Free Time from its start) is out of
  // reach (PR 828's review).
  if (globalEventId !== null && dropped.length === 0 && listed === 0) {
    return '같이 갈 파티가 없어요';
  }
  if (questIds?.length !== 0) {
    return '제시간에 갈 수 있는 파티가 없어요';
  }
  return activity === undefined ? '맞는 파티가 없어요' : `갈 수 있는 ${activity} 파티가 없어요`;
}

// What 파티 모집하기 would recruit for: an activity by its words, a Global Event with the new 파티's input.
function recruitOf(input: QuestsInput, { args }: Naming): NonNullable<AnswerReply['noPlan']>['recruit'] {
  const { event, asker } = args;
  if (input.globalEventId !== null && event !== undefined) {
    const people = [{ userId: asker.userId, constraints: [] }];
    const newQuest: NewQuestInput = {
      kind: 'new-quest',
      date: event.date,
      globalEventId: input.globalEventId,
      title: null,
      placeId: null,
      time: null,
      people,
    };
    return { title: event.title, input: newQuest };
  }
  return input.activity === undefined ? undefined : { title: input.activity };
}

// No plan: why, and what 파티 모집하기 would recruit for.
function noPlanOf(input: QuestsInput, naming: Naming): NonNullable<AnswerReply['noPlan']> {
  if (naming.args.inEventParty === true && input.globalEventId !== null) {
    return { reason: 'no-fit', lines: [plain('이미 이 행사의 파티에 있어요')] };
  }
  const recruit = recruitOf(input, naming);
  const lines = [plain(noneWords(input, naming.args.planning.dropped, naming.args.listed.size))];
  return { reason: 'no-fit', lines, ...(recruit === undefined ? {} : { recruit }) };
}

export function questAnswer(args: QuestAnswerArgs): AnswerReply {
  const naming = new EventNaming(args);
  const { input, planning } = args;
  const plans = withListedCandidates(planning.plans.map((plan) => planOf(plan, naming)));
  return {
    input,
    chips: chipsOf(planning.first, naming),
    plans,
    dropped: planning.dropped.map((drop) => droppedOf(drop, naming)),
    noPlan: plans.length > 0 ? null : noPlanOf(input, naming),
  };
}
