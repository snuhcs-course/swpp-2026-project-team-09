/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import {
  type AnswerReply,
  type LeftOutClass,
  type Lookup,
  type ReplyStep,
  type RequestContext,
} from './dto/answer.dto.js';
import { type AskOffer, type ReplyOffer } from './dto/assistant-messages.dto.js';
import { type PublishedGlobalEventDto } from '../global-events/dto/global-event.dto.js';
import { type RecruitingQuestDto } from '../quests/dto/quest.dto.js';
import { type FoundIds } from './found-ids.js';
import { type TravelBox } from './free-time/candidate-fit.js';
import { type RestaurantCard } from './free-time/restaurant-card.js';
import { type JudgedCandidates } from './free-time/travel-boxes.js';
import { type Catalogue } from './library/catalogue.js';
import { type LibraryCard } from './library/library-card.js';
import { type QuestProposal, type SentProposal } from './proposal.js';
import { type Refusal } from './refusals/refusal.dto.js';

// The parts of an AI feature that know nothing of the model library (ADR 0005). A tool is a zod schema of its input
// and a plain function that calls the main server's services as the signed-in User. A feature is an entry point with
// its own system prompt and its own set of tools. A new capability of the chat joins it as tools and a prompt fragment
// (ADR 0009), and a Feature of its own only when it has an entry point of its own. `adapter.ts` alone runs them.

// What a card shows: a Quest, a Global Event, a Restaurant or a 관정도서관 action the phone fills from the library.
export type CardKind = 'quest' | 'globalEvent' | 'restaurant' | 'library';

// A card the Assistant showed: what it is and its id, which for a Restaurant and a library card is its key. The model is given only these,
// never the card's data from an earlier message, and calls a tool again when it needs it.
export interface CardReference {
  kind: CardKind;
  id: string;
}

// One message of a conversation, as the app sends it: the User's text, or the Assistant's with the cards it showed and
// the Proposal it made, by its values. Only the last Proposal is sent back.
export type ChatMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; cards: CardReference[]; proposal: SentProposal | null };

// The map layers a reply can show with a button: the restaurants and the shuttle.
export const MAP_LAYERS = ['dining', 'shuttle'] as const;

export type MapLayer = (typeof MAP_LAYERS)[number];

// The most cards one reply shows, which is also the most an Assistant's message may send back.
export const CARDS_MAX = 20;

// A card of the reply, filled by the server in the shape of the list the app already draws it from: a Global Event as
// the 행사 tab's published list serves it, and a Quest as the Boards' recruiting list does.
// A candidate of findFreeTimeEvents also has its 이동 시간 box, which older apps ignore.
export interface GlobalEventCard extends TravelBox {
  kind: 'globalEvent';
  globalEvent: PublishedGlobalEventDto;
}

export interface QuestCard extends TravelBox {
  kind: 'quest';
  quest: RecruitingQuestDto;
}

export type Card = GlobalEventCard | QuestCard | RestaurantCard | LibraryCard;

// What the app says it can show beside the cards every version shows. Library cards are attached only for an app that
// says `library`, since older apps refuse a reply with a card they do not know. `answer`: the app draws an answer on
// the map. `events`: with `answer`, it also draws an answer of a day's events. `meet`: with `answer`, it also draws a
// meet. `area`: with `answer`, it sends the visible map area and draws its study spaces. `plan-set`: it draws 바꾸기
// and 그대로 두기 for a meeting or a meal already set (`planSet`) and words their 409s, so the server sets a meeting
// aside and refuses a second one only for it; an app without it is planned for as before (P05 ticket 17).
// `party-change`: it draws 바꾸기 for a Proposal that changes a 파티 already made (`change`) and sends its step to the
// room's 일정 수정, and opens a 파티's room for a `quest` offer, so proposeQuest changes a made 파티's time and place only
// for it (P05 ticket 30).
// `quest-cancel`: it draws the button of a `leave-quest` offer and sends it as `DELETE /quests/:questId`, so
// proposeCancel shows one only for it (P05 ticket 31).
// `pick`: it draws the `pick-place` and `pick-time` offers under a question for a Place or a time (P05 ticket 24).
export const CLIENT_CAPABILITIES = [
  'library',
  'answer',
  'events',
  'meet',
  'area',
  'plan-set',
  'party-change',
  'quest-cancel',
  'pick',
  // Draws a study answer as ranked study places, the meal answer's way (P10).
  'study-plan',
  // Draws the study answer together, a 관정 group study room at everyone's free time, with 동의 요청 보내기 (P10 ticket
  // 07). Without it the group study path is proposeStudyRoom's card.
  'study-group',
  // Draws every answer of a message that asked for several (`answers`), each step choosing its own (P05 ticket 73).
  // Without it a reply draws `answer` alone, as before.
  'answers',
] as const;

export type ClientCapability = (typeof CLIENT_CAPABILITIES)[number];

// What the presenters put in the reply beside its text, gathered over one run.
// A booking a library tool refused. A place closed then is no step's start: the User will not be there.
export interface NotDone {
  step: ReplyStep;
  closed: boolean;
}

export interface Presented {
  // Each layer once, in the order first shown.
  readonly mapButtons: MapLayer[];
  // Each card once, in the order shown.
  readonly cards: Card[];
  // At most one Proposal: the last that passed proposeQuest.
  proposal: QuestProposal | null;
  // At most one answer drawn on the map: the last a tool put there. A tool that puts a Plan there clears the Lookup, and
  // one that puts a Lookup there clears the answer. Only `presented.ts` writes it.
  answer: AnswerReply | null;
  // One answer per request of the message, in the order first presented (P05 ticket 73); a Lookup leaves them. Absent
  // until a tool presents one.
  answers?: AnswerReply[];
  // The requests of the message that ended with no answer, by their key (P05 ticket 73).
  withdrawn?: string[];
  lookup: Lookup | null;
  // What refuse wrote; the reply keeps it only without an answer or a Lookup.
  refusal: Refusal | null;
  // Buttons under the text, which the reply keeps only without an answer, a Lookup, or a refusal.
  offers?: ReplyOffer[];
  // The bookings a library tool refused, each a step that was not done (P03), and whether the place was closed then.
  notDone?: NotDone[];
  // The requests of the message in time order, when it asked for two or more (P03).
  steps?: ReplyStep[];
  // What the reply adds to the model's words for the steps the server planned into another plan than the one the model
  // worded, one short sentence each (P05 ticket 74). The model's words stay whole.
  addedWords?: string;
  // The plan of the meal answer on screen the User chose in words (choosePlan).
  select?: string;
  // A request for another plan, or another request, ended with nothing drawn: the plan on screen leaves it (P05 ticket
  // 55). Left out when the reply may be about the plan on screen.
  clears?: true;
  // Nothing stays on screen once the answers it takes off leave (P05 ticket 79): what an app that says `answers` reads
  // as `clears`.
  empties?: true;
  // The conversation's Classes left out, once a tool of the run left one out or put one back (P05 ticket 70).
  leftOut?: LeftOutClass[];
  // The question back of a time of today the User named that has passed, and its buttons (P05 ticket 80): the reply is
  // they alone and draws nothing. Only `past-time.ts` writes it.
  asks?: { text: string; offers: AskOffer[] };
  // The time card findFreeFriends built (P05 ticket 113), presented once every tool has run and only beside nothing
  // else drawn: the tools of one step run together, so a plan may be presented while the card is built.
  freeFriendsCard?: AnswerReply;
  // The 새내기 가이드's quest the reply opens, or its list (`questKey` null): an app from P06 ticket 94 opens it, and an
  // older one leaves the field. Only getTutorial writes it.
  guide?: { questKey: string | null };
}

// Who asks, when, and what their app knew as they asked, such as where they are.
export interface Asker {
  readonly userId: string;
  readonly now: Date;
  readonly context: RequestContext;
}

// Who asks, when, and what their app can show.
export interface Request extends Asker {
  readonly capabilities: readonly ClientCapability[];
  // Lines the server read for this message, added after the request context's: what is ahead (DayLookupService.ahead).
  readonly ahead?: readonly string[];
}

// What every tool of a run is given: who asks and when, the ids the run's lookups and resolvers returned, which are
// all its presenters accept, the last Proposal sent back with the conversation, whose ids proposeQuest also accepts,
// what the presenters have put in the reply, the candidates findFreeTimeEvents returned so far, and the card of each
// Restaurant findMealRestaurants returned, by its key, in order, and what the User's app can show.
export interface ToolContext extends Asker {
  readonly capabilities: ReadonlySet<ClientCapability>;
  readonly found: FoundIds;
  readonly shown: SentProposal | null;
  readonly presented: Presented;
  readonly judged: JudgedCandidates;
  readonly restaurants: Map<string, RestaurantCard>;
}

// A feature's reply: the text of the model's steps, and what the presenters put beside it.
export interface FeatureReply extends Presented {
  readonly text: string;
  // When no step wrote text and the text is the fixed sentence, how the last step ended, for the server's log.
  readonly noTextFinishReason: string | null;
}

export interface Tool {
  // What the model reads to choose the tool.
  readonly description: string;
  readonly input: z.ZodType;
  // Answers with what the model is given: plain data, or an explicit "none" with the reason.
  readonly run: (input: unknown, context: ToolContext) => Promise<unknown>;
}

// A tool whose function receives its input checked against its schema.
export function defineTool<Schema extends z.ZodType>(definition: {
  description: string;
  input: Schema;
  run: (input: z.output<Schema>, context: ToolContext) => Promise<unknown>;
}): Tool {
  const { description, input, run } = definition;
  return { description, input, run: (value, context) => run(input.parse(value), context) };
}

export interface Feature {
  // The system prompt's part that is the same for every request of the feature, whoever asks and whenever. It is sent
  // first, and on the Anthropic path the cache breakpoint ends it, so that every request with the same tools reads it
  // back (adapter.ts, anthropicOptions).
  readonly instructions: string;
  // The system prompt's lines of a request made at `now`, such as the time, sent after `instructions`.
  requestInstructions?(now: Date): string;
  // By the name the model calls each one.
  readonly tools: Readonly<Record<string, Tool>>;
  // The cards of a run that answered, from what its tools kept. Left out, they stay as the presenters put them.
  cardsAfterRun?(context: ToolContext): Card[];
  // What a run that answered changes in what was presented once every tool has run, such as the steps of a message
  // that asked for several things (P03).
  afterRun?(context: ToolContext): Promise<void>;
  // The 관정도서관 catalogue, by which a book card sent back is read in words (run-messages.ts).
  readonly libraryCatalogue?: Catalogue;
}

// What a tool answers when nothing matches, so that the model says so instead of answering from elsewhere.
export interface NoneFound {
  result: 'none';
  reason: string;
}

export function noneFound(reason: string): NoneFound {
  return { result: 'none', reason };
}
