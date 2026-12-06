/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { newIdempotencyKey as randomUUID } from '@/api/idempotency-key';
import {
  type AnswerKind,
  type DroppedReason,
  type Entry,
  type Flow,
  type Started,
  type Topic,
  type Topics,
} from './events';
import { released, track } from './usage';

// What ties the events of one flow together (P08 ticket 18): the Assistant's conversation, with its turns, and the
// action an answer's button starts. A `context_id` is a random UUID made on the phone, linked to nothing stored. The
// main server reads it from the request's `X-Context-Id` and puts it on the events that request sends. Since ticket 19
// every tracked action says where it began (`entry`). A 파티, a plan or a seat's booking from no answer keeps the
// fresh `context_id` it has had since ticket 18. A friendship and a timetable import, which had none, get one only
// once `POLICY.flowOutsideAssistant` is on: the privacy policy names a flow number for a conversation and what starts
// from its answers only.

// How long a pressed button's answer stays the origin of the next action, unless another tab opens first.
export const ORIGIN_MS = 10 * 60 * 1000;

// How long after a tapped notification a change of tab is still the notification's own opening.
export const ARRIVAL_SETTLE_MS = 3000;

interface Conversation {
  contextId: string;
  turn: number;
}

interface Pressed {
  answerKind: AnswerKind;
  topic: Topic;
  contextId: string;
  turn: number;
  at: number;
}

// The request being started: its context, and who hears the main server's id of it once it answered.
interface Starting {
  contextId: string | null;
  note: (requestId: string) => void;
}

let conversation: Conversation = { contextId: randomUUID(), turn: 0 };
let pressed: Pressed | null = null;
// The kind of the latest answer that came, which a button pressed under it is counted for.
let latestKind: AnswerKind = 'text';
// Its topics (P08 ticket 21).
const NO_TOPICS: Required<Topics> = { topic: 'other', topics: ['other'] };
let latestTopics: Required<Topics> = NO_TOPICS;
// The context of the request being started, read by the main server's client as the request is made.
let starting: Starting | null = null;
// A tapped notification the next action began from, and when it was tapped.
let arrival: { entry: 'push'; at: number } | null = null;

// 새 대화, or another conversation taken up: the next turn starts a new conversation.
export function newConversation(): void {
  conversation = { contextId: randomUUID(), turn: 0 };
  latestKind = 'text';
  latestTopics = NO_TOPICS;
}

// The conversation's next question: its id and the turn's number, from 1.
export function nextTurn(): { context_id: string; turn: number } {
  conversation = { ...conversation, turn: conversation.turn + 1 };
  return { context_id: conversation.contextId, turn: conversation.turn };
}

// The conversation's id and the turn of its latest question.
export function currentTurn(): { context_id: string; turn: number } {
  return { context_id: conversation.contextId, turn: conversation.turn };
}

// An answer came: buttons pressed after it are counted for its kind and its topics.
export function answerCame(answerKind: AnswerKind, topics: Required<Topics> = NO_TOPICS): void {
  latestKind = answerKind;
  latestTopics = topics;
}

// The topics of the latest answer that came.
export function latestAnswerTopics(): Required<Topics> {
  return latestTopics;
}

// The kind of the latest answer that came.
export function latestAnswerKind(): AnswerKind {
  return latestKind;
}

// A button under an answer was pressed: its kind, conversation and turn are the origin of the next action.
export function keepOrigin(answerKind: AnswerKind, now = Date.now(), topic: Topic = latestTopics.topic): void {
  pressed = { answerKind, topic, contextId: conversation.contextId, turn: conversation.turn, at: now };
}

// A kept origin no action took (P08 ticket 19): one event with why, whatever PostHog does.
function dropped(kept: Pressed, reason: DroppedReason): void {
  try {
    track('assistant_origin_dropped', {
      context_id: kept.contextId,
      turns: kept.turn,
      origin: kept.answerKind,
      ...originTopic(kept),
      reason,
    });
  } catch {
    // The User's action goes on whatever PostHog does.
  }
}

// Another tab opened: no action after it started from an answer, or from a tapped notification.
export function forgetOrigin(now = Date.now()): void {
  const kept = pressed;
  pressed = null;
  arrival = null;
  if (kept !== null) {
    dropped(kept, now - kept.at > ORIGIN_MS ? 'expired' : 'tab_changed');
  }
}

// A notification was tapped: the next action began from it, until another tab opens or 10 minutes pass.
export function arrivedBy(entry: 'push', now = Date.now()): void {
  arrival = { entry, at: now };
}

// The five tabs, by their route, and what an action that starts under each is said to have begun from.
const TABS: ReadonlyMap<string, Entry> = new Map([
  ['/main', 'map'],
  ['/party', 'party_board'],
  ['/events', 'events'],
  ['/today', 'today'],
  ['/me', 'me'],
]);
let tab: string | null = null;

// At each change of screen: opening another tab forgets the answer pressed (`forgetOrigin`). A screen over a tab, such
// as the party form, keeps it. The tab a tapped notification itself opens keeps the notification.
export function tabSeen(route: string, now = Date.now()): void {
  if (!TABS.has(route) || route === tab) {
    return;
  }
  if (tab !== null) {
    const opening = arrival !== null && now - arrival.at <= ARRIVAL_SETTLE_MS ? arrival : null;
    forgetOrigin(now);
    arrival = opening;
  }
  tab = route;
}

// Where an action that starts now began, when its caller does not say: the notification tapped, or the tab.
function entryNow(now: number): Entry {
  const arrived = arrival;
  arrival = null;
  if (arrived !== null && now - arrived.at <= ORIGIN_MS) {
    return arrived.entry;
  }
  return (tab === null ? undefined : TABS.get(tab)) ?? 'unknown';
}

// A flow id for an action that had none before ticket 19 (a friendship, a timetable import): none while the policy
// does not name one.
function ownContext(): { context_id?: string } {
  return released('flowOutsideAssistant') ? { context_id: randomUUID() } : {};
}

// What the next action's `_requested` takes, once: the answer it started from with its conversation and turn, or
// `none` with a context of its own, as since ticket 18. `entry`: where the caller says it began, when it knows; an answer's button wins.
export function takeOrigin(now = Date.now(), entry?: Entry): Flow {
  const kept = pressed;
  pressed = null;
  if (kept !== null && now - kept.at <= ORIGIN_MS) {
    arrival = null;
    return originOf(kept);
  }
  if (kept !== null) {
    dropped(kept, 'expired');
  }
  return { origin: 'none', context_id: randomUUID(), entry: entry ?? entryNow(now) };
}

// The kept answer's topic as an event carries it: nothing while the policy does not name it.
function originTopic(kept: Pressed): { origin_topic?: Topic } {
  return released('answerTopic') ? { origin_topic: kept.topic } : {};
}

function originOf(kept: Pressed): Flow {
  return {
    origin: kept.answerKind,
    ...originTopic(kept),
    context_id: kept.contextId,
    turns: kept.turn,
    entry: 'assistant',
  };
}

// Where an event that is no action was sent from, when its caller does not say (P08 ticket 21): the notification
// tapped or the tab, read and left as it is for the action that may follow.
export function entryHere(now = Date.now()): Entry {
  if (arrival !== null && now - arrival.at <= ORIGIN_MS) {
    return arrival.entry;
  }
  return (tab === null ? undefined : TABS.get(tab)) ?? 'unknown';
}

// The flow of a change to a Quest the User already holds (P08 ticket 21): the answer whose button was pressed, while
// it is still kept, or `none` with a context of its own. Nothing is taken: a kept origin stays for the action its
// button starts, and a tapped notification for the action after it.
export function readOrigin(now = Date.now(), entry?: Entry): Flow {
  if (pressed !== null && now - pressed.at <= ORIGIN_MS) {
    return originOf(pressed);
  }
  return { origin: 'none', context_id: randomUUID(), entry: entry ?? entryHere(now) };
}

// The flow of an action that never starts from an answer, a friendship or a timetable import: where it began. A kept
// origin stays for the action it was pressed for.
export function startFlow(entry?: Entry, now = Date.now()): Started {
  return { ...ownContext(), entry: entry ?? entryNow(now) };
}

// Runs `start`, which makes its request to the main server at once, with `contextId` as the request's context when
// the flow has one. `note` hears the main server's id of that request once it answered.
export function withContextId<T>(
  contextId: string | undefined,
  start: () => T,
  note: (requestId: string) => void = () => {},
): T {
  starting = { contextId: contextId ?? null, note };
  try {
    return start();
  } finally {
    starting = null;
  }
}

// A Quest is being made in several requests (P08 ticket 22): attending a Global Event makes the Quest, and the form
// then sets its recruiting and adds its steps. Those requests are part of the making and no change to a Quest the
// User holds, so they send no `quest_change_*`, and the main server is told to send no `quest_changed` for them. The
// mark is of the Quest being made, by its id (pull request 1049's review): a change to another Quest in the meantime
// is a change as any other. A count for each, as two makings of one Quest may overlap.
const making = new Map<string, number>();

export async function whileMaking<T>(questId: string, run: () => Promise<T>): Promise<T> {
  making.set(questId, (making.get(questId) ?? 0) + 1);
  try {
    return await run();
  } finally {
    const left = (making.get(questId) ?? 1) - 1;
    if (left > 0) {
      making.set(questId, left);
    } else {
      making.delete(questId);
    }
  }
}

// Whether the Quest is being made now.
export function makingNow(questId: string): boolean {
  return making.has(questId);
}

// The request being made now, for its `X-Context-Id` and its answer's `X-Request-Id`, or null.
export function startingRequest(): Starting | null {
  return starting;
}

// The context of the request being made now, or null.
export function startingContextId(): string | null {
  return starting?.contextId ?? null;
}
