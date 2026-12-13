/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type {
  AnswerLine,
  ConditionChip,
  KeptQuest,
  MapScene,
  MenuDish,
  PlacePoint,
  PlanInput,
  RequestContext,
  TimeBand,
} from './assistant-types';

// The main server's `Lookup` (`assistant/dto/answer.dto.ts`), the same shape.

// An answer drawn on the map that has no Plan: where a Place is, the way and the time to it, a Friend, a menu, a
// pressed Place, a day's Classes, the Tutorial Quests in order, or the study spaces of the visible area.
export interface Lookup {
  kind: 'way' | 'friend' | 'menu' | 'place' | 'day' | 'tutorial' | 'study';
  // The conditions it used; a Lookup is not recalculated.
  chips: ConditionChip[];
  // At most two, after a day's title.
  lines: AnswerLine[];
  basis: string[];
  scene: MapScene;
  // When a time matters; it has no handles.
  band: TimeBand | null;
  // The card's buttons, the main one first.
  actions: LookupAction[];
  // A pressed Place's or Friend's card; absent for a Lookup the User asked for.
  card?: LookupCard | null;
  // The list the card shows under the lines: a day's Classes, or the Tutorial Quests in order.
  steps?: LookupStep[];
  // One short line of the card above its buttons.
  note?: string;
  // A menu Lookup's facts: the meal's hours that day ("HH:MM"), null when none were kept, and the dishes of its main
  // corner with their prices. Absent from any other Lookup, and from a main server before P05 ticket 12.
  menu?: LookupMenu;
  // A day's: the User's Quests the question asked about, nearest first (P05 ticket 17). Absent from any other Lookup, and
  // from a main server before it.
  kept?: KeptQuest[];
  // An answer that only tells a fact (P05 ticket 47): a Restaurant's hours or its menu. It has no main action of its own
  // in the dock; its `actions` stay for the Place's card. Absent from any other Lookup, and from a main server before it.
  fact?: true;
  // A menu question's Restaurant that cannot be done now (P04 ticket 72): its menu, shown as a meal answer shows a place
  // opened from its list, with why in its head, in place of the chips, the lines, and the basis. Absent from any other
  // Lookup, and from a main server before it.
  menuView?: MenuView;
}

export interface MenuView {
  restaurant: string;
  date: string;
  meal: 'lunch' | 'dinner';
  // Why it cannot be done, in a few words: a closure's own words ("공대수시면접으로 인해 휴점합니다"), "시간이 안 맞아요".
  why: string;
}

export interface LookupMenu {
  hours: { opensAt: string; closesAt: string } | null;
  dishes: MenuDish[];
}

// A row of a Lookup's list: the time at the left ("13:51", or "11:00–11:50" for a Class), and the text at the right.
export interface LookupStep {
  at: string | null;
  text: string;
}

export interface LookupCard {
  title: string;
  subtitle: string | null;
  facts: CardFact[];
  // The one-line suggestion.
  note: string | null;
}

export interface CardFact {
  icon: 'route' | 'clock' | 'meal' | 'flag' | 'user' | 'pin' | 'lock' | 'calendar';
  text: string;
  // Not drawn since P06-173: every line of a card has one weight.
  strong: boolean;
  // A Friend's line, which opens that Friend's card.
  userId: string | null;
  // A detail of the fact above it, such as how the shuttle is taken, drawn small under it with no icon (P06-173).
  detail?: true;
}

export type LookupAction =
  // 길찾기
  // From `from` when the way was measured from there, by the shuttle from `ride.board` to `ride.alight` (P06-173).
  | { kind: 'guide'; to: PlacePoint; from?: PlacePoint; ride?: { board: PlacePoint; alight: PlacePoint } }
  // A leave-by notification at `at`.
  | { kind: 'remind'; at: string; text: string }
  // 만나기
  | { kind: 'meet'; userId: string }
  // Sent to POST /assistant/answers.
  | { kind: 'plan'; label: string; input: PlanInput }
  // Sent as the User's words.
  | { kind: 'ask'; label: string; text: string };

// A building or a Friend's face pressed on the everyday map.
export type Tapped = NonNullable<RequestContext['tapped']>;
