/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { OpenCard } from '@/api/request-context-types';
import type { Place } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { characters } from '@/features/map/short-name';

// A card of the everyday map as the chat's context (the user, 2026-11-29: "진행해봐" on the card-to-AI proposal). While
// it is open the input asks about it, and once the input takes the focus it folds into a chip over the input, like an
// attached file. The question goes to the Assistant as plain words with the card named in front, which the Assistant
// reads as if the User had typed the name; the screen shows the kind's square and the User's own words.

// `party` is a recruiting 파티 the User does not hold; `quest` a Quest the User holds, alone or as a 파티 they are in;
// `guide` a 새내기 가이드 item, a Quest made from one included.
export type ContextKind = 'study' | 'dining' | 'event' | 'party' | 'quest' | 'guide' | 'stop' | 'building';

// What is attached: the kind, the name, and the card to open again from the chip.
export interface CardContext {
  kind: ContextKind;
  name: string;
  source: { card: string } | { place: Place };
  // What the request sends of the card beside its name, for a card the main server knows by its key.
  sent?: OpenCard;
}

// Each kind's word in the question sent, and the examples over the keyboard while it is attached: questions the
// Assistant can already answer by the name.
export const CONTEXT_KINDS: Record<ContextKind, { word: string; examples: readonly string[] }> = {
  study: { word: '공부공간', examples: ['지금 자리 있어?', '몇 시까지 해?', '여기서 같이 공부할 사람'] },
  dining: { word: '식당', examples: ['오늘 메뉴 뭐야?', '지금 열었어?'] },
  event: { word: '행사', examples: ['같이 갈 파티 있어?', '언제 어디서 해?'] },
  party: { word: '파티', examples: ['일정 알려줘'] },
  quest: { word: '퀘스트', examples: ['일정 알려줘'] },
  guide: { word: '가이드', examples: ['오늘 언제 갈 수 있어?'] },
  stop: { word: '정류장', examples: ['다음 셔틀 언제 와?'] },
  building: { word: '건물', examples: ['여기 가는 길', '이 건물 식당 있어?'] },
};

// The map's cards that attach, by their kind. A Friend's and a 파티 member's card do not: their names and places going
// to the AI provider is a policy matter left for later. A shuttle on its way is no place to ask about.
const KIND_OF_CARD: Partial<Record<CardView['kind'], ContextKind>> = {
  study: 'study',
  dining: 'dining',
  'global-event': 'event',
  party: 'party',
  'shared-quest': 'party',
  'shuttle-stop': 'stop',
  'place-group': 'building',
  guide: 'guide',
};

// A 새내기 가이드 item, by which a Quest made from it is known: the Quest keeps the item's title.
export interface GuideItem {
  key: string;
  title: string;
}

type AskedCard = Pick<CardView, 'id' | 'kind' | 'title' | 'event' | 'guide'> & { primary?: CardView['primary'] };

// A recruiting 파티 the User has not joined: its card offers 참여하기. Every other 파티 or Quest card on the map is a
// Quest the User holds, which the Assistant's recruiting search never finds (demo backlog row 12).
function recruiting({ primary }: AskedCard): boolean {
  return primary?.action === 'join' && primary.done !== true;
}

function questContext(card: AskedCard, guides: readonly GuideItem[]): CardContext {
  const source = { card: card.id };
  if (recruiting(card)) {
    return { kind: 'party', name: card.title, source };
  }
  const guide = card.kind === 'shared-quest' ? guides.find(({ title }) => title === card.title) : undefined;
  return guide === undefined
    ? { kind: 'quest', name: card.title, source }
    : { kind: 'guide', name: card.title, source, sent: { kind: 'guide', key: guide.key } };
}

// A Global Event's card also sends the event's id, so that the Assistant reads that very event whole (P05 ticket 124).
// A Quest's card is a recruiting 파티's, a Quest the User holds, or one made from a 새내기 가이드 item (`guides`), sent with
// the item's key, so that the Assistant answers from the item and the User's day. A 새내기 가이드 item's own card on the map
// (P06 ticket 172) goes with its key too.
export function contextOfCard(card: AskedCard, guides: readonly GuideItem[] = []): CardContext | null {
  const { id, kind, title, event, guide } = card;
  const contextKind = KIND_OF_CARD[kind];
  if (contextKind === undefined) {
    return null;
  }
  if (contextKind === 'party') {
    return questContext(card, guides);
  }
  const context: CardContext = { kind: contextKind, name: title, source: { card: id } };
  if (guide !== undefined) {
    return { ...context, sent: { kind: 'guide', key: guide.key } };
  }
  return kind === 'global-event' && event !== undefined
    ? { ...context, sent: { kind: 'event', key: event.id } }
    : context;
}

// A building pressed on the map, by the name its card heads with.
export function contextOfPlace(place: Place, name: string): CardContext {
  return { kind: 'building', name, source: { place } };
}

// The input's field: the window's width less the input's sides (16 each), its bar's padding (16 and 4), the gap (8)
// and the send button (40), at the field's 16 points times the phone's font scale.
const FIELD_LESS = 100;
const FIELD_FONT = 16;
// "…에 대해 물어보세요" in ems, a Hangul syllable taken as one, and one more for the cursor and the font's own widths.
const HINT_EMS = 10.5;

// What the input asks while a card is open or attached, on one line however long the name and however large the font
// (the user's phone, 2026-11-30): the name is cut with "…", never "에 대해 물어보세요".
export function contextPlaceholder(
  { name }: Pick<CardContext, 'name'>,
  { width, fontScale }: { width: number; fontScale: number },
): string {
  const room = Math.max(1, Math.floor((width - FIELD_LESS) / (FIELD_FONT * fontScale) - HINT_EMS));
  const letters = characters(name);
  const shown = letters.length <= room + 1 ? name : `${letters.slice(0, room).join('')}…`;
  return `${shown}에 대해 물어보세요`;
}

// The words sent: the User's own, with the attached card named in front, such as "「관정관」(공부공간)에 대해: 지금 자리
// 있어?". The name stands in 「」, as a name and nothing more: a 파티's or an event's title is others' words.
export function askedWith(context: Pick<CardContext, 'kind' | 'name'> | null, words: string): string {
  return context === null ? words : `「${context.name}」(${CONTEXT_KINDS[context.kind].word})에 대해: ${words}`;
}

const KINDS: readonly ContextKind[] = ['study', 'dining', 'event', 'party', 'quest', 'guide', 'stop', 'building'];
const KIND_OF_WORD = new Map(KINDS.map((kind) => [CONTEXT_KINDS[kind].word, kind] as const));
const ASKED = /^「(.+)」\(([^()]+)\)에 대해: ([\s\S]*)$/u;

// The words sent read back for the screen: the kind of the card they were asked with, and the User's own words.
export function readAsked(text: string): { kind: ContextKind | null; words: string } {
  const match = ASKED.exec(text);
  const kind = match === null ? undefined : KIND_OF_WORD.get(match[2]);
  return match === null || kind === undefined ? { kind: null, words: text } : { kind, words: match[3] };
}
