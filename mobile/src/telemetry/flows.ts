/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { newIdempotencyKey as randomUUID } from '@/api/idempotency-key';
import type { AnswerKind, Origin } from './events';

// What ties the events of one flow together (P08 ticket 18): the Assistant's conversation, with its turns, and the
// action an answer's button starts. A `context_id` is a random UUID made on the phone, linked to nothing stored. The
// main server reads it from the request's `X-Context-Id` and puts it on the events that request sends.

// How long a pressed button's answer stays the origin of the next action, unless another tab opens first.
export const ORIGIN_MS = 10 * 60 * 1000;

interface Conversation {
  contextId: string;
  turn: number;
}

interface Pressed {
  answerKind: AnswerKind;
  contextId: string;
  turn: number;
  at: number;
}

let conversation: Conversation = { contextId: randomUUID(), turn: 0 };
let pressed: Pressed | null = null;
// The kind of the latest answer that came, which a button pressed under it is counted for.
let latestKind: AnswerKind = 'text';
// The context of the request being started, read by the main server's client as the request is made.
let starting: string | null = null;

// 새 대화, or another conversation taken up: the next turn starts a new conversation.
export function newConversation(): void {
  conversation = { contextId: randomUUID(), turn: 0 };
  latestKind = 'text';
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

// An answer came: buttons pressed after it are counted for its kind.
export function answerCame(answerKind: AnswerKind): void {
  latestKind = answerKind;
}

// The kind of the latest answer that came.
export function latestAnswerKind(): AnswerKind {
  return latestKind;
}

// A button under an answer was pressed: its kind, conversation and turn are the origin of the next action.
export function keepOrigin(answerKind: AnswerKind, now = Date.now()): void {
  pressed = { answerKind, contextId: conversation.contextId, turn: conversation.turn, at: now };
}

// Another tab opened: no action after it started from an answer.
export function forgetOrigin(): void {
  pressed = null;
}

// The five tabs, by their route.
const TABS = new Set(['/main', '/party', '/events', '/today', '/me']);
let tab: string | null = null;

// At each change of screen: opening another tab forgets the answer pressed (`forgetOrigin`). A screen over a tab, such
// as the party form, keeps it.
export function tabSeen(route: string): void {
  if (!TABS.has(route) || route === tab) {
    return;
  }
  if (tab !== null) {
    forgetOrigin();
  }
  tab = route;
}

// What the next action's `_requested` takes, once: the answer it started from with its conversation and turn, or
// `none` with a context of its own.
export function takeOrigin(now = Date.now()): { origin: Origin; context_id: string; turns?: number } {
  const kept = pressed;
  pressed = null;
  if (kept === null || now - kept.at > ORIGIN_MS) {
    return { origin: 'none', context_id: randomUUID() };
  }
  return { origin: kept.answerKind, context_id: kept.contextId, turns: kept.turn };
}

// Runs `start`, which makes its request to the main server at once, with `contextId` as the request's context.
export function withContextId<T>(contextId: string, start: () => T): T {
  starting = contextId;
  try {
    return start();
  } finally {
    starting = null;
  }
}

// The context of the request being made now, for its `X-Context-Id`, or null.
export function startingContextId(): string | null {
  return starting;
}
