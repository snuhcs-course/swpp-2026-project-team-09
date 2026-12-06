/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type LlmProvider, MODEL_IDS } from '../common/llm-keys.js';
import { JoinPolicy } from '../generated/prisma/client.js';

// The main server's usage events (README.md: Usage data), each with the only properties it may carry: a count, a
// yes/no, whole minutes or milliseconds, or a word of a closed list. Never an id, a name, a title, a Place or any
// text. The service adds `source: 'server'` to every one, and the request's ties to an event of the request's own User
// (`context_id`, `session_id`, `app_release`; P08 ticket 19), and `account_age_days` once `POLICY.accountAge` is on;
// nothing else is sent.
export interface UsageEvents {
  // The Assistant answered POST /assistant/messages with 200.
  assistant_reply_completed: Record<string, never>;
  // A run of the model for POST /assistant/messages ended, answered or not (P08 ticket 19): what it took, never what
  // was asked or answered, nor a tool's input or result.
  assistant_run_completed: RunProperties;
  // A 파티 was stored: the form's Quest, a Global Event's new Quest, or a Plan's Quest that is not taken alone.
  // `invited_count`: the Friends the same request invited.
  party_creation_completed: { visibility: PartyVisibility; invited_count: number; global_event: boolean };
  // The User was stored as a Holder; for an accepted join request, the User who asked. The counts are of the other
  // Holders, read after the commit: those who were and were not the joiner's Friends.
  party_join_completed: {
    how: JoinHow;
    friends_in_party: number;
    strangers_in_party: number;
    leader_was_friend: boolean;
  };
  // A join request was stored, for the User who asked (P08 ticket 18). The app's first stage of a join has the same
  // name: every insight on it filters on `source`.
  party_join_requested: { leader_was_friend: boolean };
  // The Leader answered a join request, for the Leader, with whole minutes from the request to the answer.
  party_join_answered: { answer: 'approved' | 'declined'; minutes: number };
  // A 파티 closed, once, for one of its Holders who chose usage data: its time ended or it was deleted. The three
  // `joined_*` counts are left out when a Holder's way in is not known (added by an older pod during the rollout).
  party_closed: {
    members: number;
    pairs_not_friends: number;
    visibility: PartyVisibility;
    joined_directly?: number;
    joined_by_request?: number;
    joined_by_invitation?: number;
    ended: 'time_over' | 'deleted';
  };
  // A friendship was stored; sent once for each of the two Users. `same_party`: the two held one Quest.
  friendship_creation_completed: { how: FriendshipHow; same_party: boolean };
  // The User changed Location Sharing to another value: the Master Switch, a Friend's level, or the Party's switch.
  location_sharing_changed:
    | { what: 'master' | 'party'; on: boolean }
    | { what: 'friend'; on: boolean; level: 'timetable' | 'building' | 'exact' };
  // A Party (활성 파티) was opened, for its opener: the Holders of its Quest, the opener among them (0 for a Party
  // without a Quest), and whether any two of them are not Friends.
  party_activated: { holders: number; strangers: boolean };
  // A User entered a Party after its opener, by any way in: whether they are not Friends with at least one other
  // member.
  party_entered: { stranger_to_members: boolean };
  // A Holder saved a 한마디 (a cleared one sends nothing): the Quest's visibility and whether any other Holder is not
  // the writer's Friend. Never the note.
  holder_note_saved: { visibility: PartyVisibility; strangers_in_party: boolean };
  // A Quest the User holds changed by the User (P08 ticket 21): what changed, whether another held it then, and for a
  // mark of done, a leaving and an ending the whole hours since the Quest was made. For a member the Leader removed
  // the event is the member's, `removed`. Sent only while POLICY.questLifecycle is on.
  quest_changed: { change: QuestChange; party: boolean; hours_since_made?: number };
  // A push handed to Expo's push service for the User (P08 ticket 21), one event per User and push: its kind in the
  // app's five words, the devices it was sent to, and whether Expo took it for at least one. The service adds the
  // push's random id as `push_id`, the same the push carries. Sent only while POLICY.pushSent is on.
  push_sent: { kind: PushWord; devices: number; delivered: boolean };
}

// What the User did to a Quest they hold: marked it done or cleared the mark, changed its settings, added, changed or
// cancelled a step, left it, ended it for everyone, or was removed from it by its Leader.
export type QuestChange =
  | 'done'
  | 'undone'
  | 'settings'
  | 'step_added'
  | 'step_edited'
  | 'step_cancelled'
  | 'left'
  | 'ended'
  | 'removed';

// A push's kind in the five words of the app's `push_opened` (`mobile/src/push/push-kind.ts`, the same rule), so that
// the pushes opened divide by the pushes sent, kind by kind.
export type PushWord = 'invitation' | 'join_request' | 'holder_note' | 'party_news' | 'other';

export function pushWord(kind: string): PushWord {
  if (kind === 'invitation') {
    return 'invitation';
  }
  if (kind === 'join-asked') {
    return 'join_request';
  }
  if (kind === 'holder-note') {
    return 'holder_note';
  }
  return kind.startsWith('party-') ? 'party_news' : 'other';
}

// The model's own word for why a step ended, and `none` for a run that ended before its first step did.
export const FINISH_REASONS = ['stop', 'length', 'content-filter', 'tool-calls', 'error', 'other', 'none'] as const;
export type FinishReason = (typeof FINISH_REASONS)[number];

// How a run ended: with a reply; with no answer inside its steps; out of its time; refused or failed by the model's
// provider; or by anything else.
export type RunOutcome = 'answered' | 'no_answer' | 'timeout' | 'model_error' | 'error';

declare const registered: unique symbol;

// A word this server's code holds, never one a request or the model gave: a model's id (`modelWord`), or the name of
// one of the chat's tools (`toolWords`).
export type RegisteredWord = string & { readonly [registered]: true };

export interface RunProperties {
  // How many messages of the User the request held, the latest among them; the whole run's time; and how it ended.
  // The policy names all three, and they are always sent.
  user_messages: number;
  total_ms: number;
  outcome: RunOutcome;
  // The model's id as the provider is asked for it, and the provider (`via`). Sent only while POLICY.runModel is on.
  model?: RegisteredWord;
  via?: LlmProvider;
  // The model calls that ended; every call of a tool, and the calls that failed; the time inside tools, summed over
  // the calls (tools of one step run together, so it can be more than the step took); and the last step's finish
  // reason. Sent only while POLICY.runSteps is on.
  steps?: number;
  tool_calls?: number;
  tool_errors?: number;
  tool_ms?: number;
  finish?: FinishReason;
  // The chat's tools that ran, each once, in the alphabet's order. Sent only while POLICY.toolNames is on.
  tools?: readonly RegisteredWord[];
  // Sent only while POLICY.tokens is on.
  input_tokens?: number;
  output_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
}

// The values the privacy policy's part "사용 기록" does not name yet (P08 ticket 19). Each is built and left off, and
// is turned on with the policy's wording, not before:
// - `requestId`: the request's id on an event;
// - `tokens`: a run's token counts;
// - `toolNames`: the names of the tools a run used (the policy names the answer's kind, not what the model looked up);
// - `runModel`: the model that ran and its provider;
// - `runSteps`: a run's step and tool-call counts, its time inside tools and the model's finish reason (the policy
//   names the answer's time and whether it came, not how the model got there);
// - `accountAge`: `account_age_days` on every event, the whole days since the User's first sign-in;
// - `questLifecycle` (ticket 21): `quest_changed`, a Quest marked done or not, changed, left or ended;
// - `pushSent` (ticket 21): `push_sent`, and the random id a push carries for the app's `push_opened` to echo.
export const POLICY: {
  requestId: boolean;
  tokens: boolean;
  toolNames: boolean;
  runModel: boolean;
  runSteps: boolean;
  accountAge: boolean;
  questLifecycle: boolean;
  pushSent: boolean;
} = {
  requestId: false,
  tokens: false,
  toolNames: false,
  runModel: false,
  runSteps: false,
  accountAge: false,
  questLifecycle: false,
  pushSent: false,
};

export function modelWord(provider: LlmProvider): RegisteredWord {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a constant of this server's code
  return MODEL_IDS[provider] as RegisteredWord;
}

// Of `names`, those that are tools of the chat that ran, each once and in order. A name the model made up is left out.
export function toolWords(names: Iterable<string>, registry: ReadonlySet<string>): RegisteredWord[] {
  const known = [...new Set(names)].filter((name) => registry.has(name)).toSorted();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- names of the chat's own tools
  return known as RegisteredWord[];
}

export function finishReason(reason: string | null): FinishReason {
  return FINISH_REASONS.find((known) => known === reason) ?? (reason === null ? 'none' : 'other');
}

// The model's own word for why a step ended, and `none` for a run that ended before its first step did.
export const FINISH_REASONS = ['stop', 'length', 'content-filter', 'tool-calls', 'error', 'other', 'none'] as const;
export type FinishReason = (typeof FINISH_REASONS)[number];

// How a run ended: with a reply; with no answer inside its steps; out of its time; refused or failed by the model's
// provider; or by anything else.
export type RunOutcome = 'answered' | 'no_answer' | 'timeout' | 'model_error' | 'error';

declare const registered: unique symbol;

// A word this server's code holds, never one a request or the model gave: a model's id (`modelWord`), or the name of
// one of the chat's tools (`toolWords`).
export type RegisteredWord = string & { readonly [registered]: true };

export interface RunProperties {
  // How many messages of the User the request held, the latest among them; the whole run's time; and how it ended.
  // The policy names all three, and they are always sent.
  user_messages: number;
  total_ms: number;
  outcome: RunOutcome;
  // The model's id as the provider is asked for it, and the provider (`via`). Sent only while POLICY.runModel is on.
  model?: RegisteredWord;
  via?: LlmProvider;
  // The model calls that ended; every call of a tool, and the calls that failed; the time inside tools, summed over
  // the calls (tools of one step run together, so it can be more than the step took); and the last step's finish
  // reason. Sent only while POLICY.runSteps is on.
  steps?: number;
  tool_calls?: number;
  tool_errors?: number;
  tool_ms?: number;
  finish?: FinishReason;
  // The chat's tools that ran, each once, in the alphabet's order. Sent only while POLICY.toolNames is on.
  tools?: readonly RegisteredWord[];
  // Sent only while POLICY.tokens is on.
  input_tokens?: number;
  output_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
}

// The values the privacy policy's part "사용 기록" does not name yet (P08 ticket 19). Each is built and left off, and
// is turned on with the policy's wording, not before:
// - `requestId`: the request's id on an event;
// - `tokens`: a run's token counts;
// - `toolNames`: the names of the tools a run used (the policy names the answer's kind, not what the model looked up);
// - `runModel`: the model that ran and its provider;
// - `runSteps`: a run's step and tool-call counts, its time inside tools and the model's finish reason (the policy
//   names the answer's time and whether it came, not how the model got there);
// - `accountAge`: `account_age_days` on every event, the whole days since the User's first sign-in.
export const POLICY: {
  requestId: boolean;
  tokens: boolean;
  toolNames: boolean;
  runModel: boolean;
  runSteps: boolean;
  accountAge: boolean;
} = {
  requestId: false,
  tokens: false,
  toolNames: false,
  runModel: false,
  runSteps: false,
  accountAge: false,
};

export function modelWord(provider: LlmProvider): RegisteredWord {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a constant of this server's code
  return MODEL_IDS[provider] as RegisteredWord;
}

// Of `names`, those that are tools of the chat that ran, each once and in order. A name the model made up is left out.
export function toolWords(names: Iterable<string>, registry: ReadonlySet<string>): RegisteredWord[] {
  const known = [...new Set(names)].filter((name) => registry.has(name)).toSorted();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- names of the chat's own tools
  return known as RegisteredWord[];
}

export function finishReason(reason: string | null): FinishReason {
  return FINISH_REASONS.find((known) => known === reason) ?? (reason === null ? 'none' : 'other');
}

export type JoinHow = 'joined_directly' | 'invitation_accepted' | 'request_accepted';

export type FriendshipHow = 'request_accepted' | 'invite_link_accepted' | 'requests_crossed';

export type UsageEvent = keyof UsageEvents;

// A property's value as PostHog is handed it.
export type UsageValue = string | number | boolean | readonly string[];

// `public` for an Open or Approval Quest, `private` for a Closed one.
export type PartyVisibility = 'public' | 'private';

export function visibilityOf(joinPolicy: JoinPolicy): PartyVisibility {
  return joinPolicy === JoinPolicy.closed ? 'private' : 'public';
}
