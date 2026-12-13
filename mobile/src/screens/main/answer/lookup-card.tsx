/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { ConditionChip } from '@/api/assistant-types';
import type { Lookup, LookupAction } from '@/api/lookup-types';
import type { Refusal } from '@/api/refusal-types';
import { ActionRow, Button, color, Icon, size, space, text } from '@/design-system';
import type { Chat } from '@/features/assistant/use-chat';
import {
  type GuideAction,
  mainActionOf,
  type MeetAction,
  type ShownLookup,
} from '@/features/assistant/use-shown-lookup';
import { useFriendProfile } from '@/features/friends/use-friend-profile';
import { MEET, useMeetAsk } from '../meet-button';
import { AnswerLines } from './answer-lines';
import { CardNote } from './card-note';
import { ReadOnlyChip } from './condition-chips';
import { MenuViewCard } from './meal-menu';
import { type ButtonOffer, isButton, pressOffer } from './refusal-reply';
import { ROUTE_BUTTON } from '@/features/map/route-words';
import { pressedAs } from './pressed-as';

// As high as the answer's chips, whose touch area "근거" shares.
const CHIP_HEIGHT = 34;
const HIT_SLOP = (size.touchMin - CHIP_HEIGHT) / 2;
interface ChipsProps {
  chips: readonly ConditionChip[];
  // Null when the Lookup has no basis.
  basis: { open: boolean; toggle: () => void } | null;
}

// The conditions the Lookup used, which take no press, in lines that wrap, with "근거" or "근거 접기" fixed at the
// right of the first line, as on a Plan's card.
export function Chips({ chips, basis }: ChipsProps): ReactElement {
  const words = basis?.open === true ? '근거 접기' : '근거';
  return (
    <View style={styles.row}>
      <View style={styles.chips}>
        {chips.map((chip) => (
          <ReadOnlyChip
            key={`${chip.kind}-${chip.userId ?? chip.text}`}
            label={chip.text}
            marked={chip.kind === 'person'}
          />
        ))}
      </View>
      {basis === null ? null : (
        <Pressable
          accessibilityLabel={words}
          accessibilityRole="button"
          hitSlop={HIT_SLOP}
          onPress={basis.toggle}
          style={({ pressed }) => [styles.corner, pressed && styles.pressed]}
        >
          <Text style={styles.cornerLabel}>{words}</Text>
          <Icon color={color.blue600} name={basis.open ? 'chevronUp' : 'chevronRight'} size={14} />
        </Pressable>
      )}
    </View>
  );
}

export interface MainButton {
  label: string;
  onPress: () => void;
}

type AskAction = Extract<LookupAction, { kind: 'ask' }>;

interface AsksProps {
  // The Lookup's `ask` actions, whose words are sent as if typed ("관정 보기"): they ask a new question, so they stay in
  // the card (P05 ticket 116).
  asks: readonly AskAction[];
  onAsk: (words: string) => void;
}

// The `ask` actions; none when the Lookup has none. Its main button stands in the row over the input.
function Asks({ asks, onAsk }: AsksProps): ReactElement | null {
  if (asks.length === 0) {
    return null;
  }
  return (
    <View style={styles.buttons}>
      {asks.map(({ label, text: words }) => (
        <Button
          key={label}
          onPress={() => {
            onAsk(words);
          }}
          variant="secondary"
        >
          {label}
        </Button>
      ))}
    </View>
  );
}

interface LookupCardProps {
  lookup: Lookup;
  shown: ShownLookup;
  // A refusal of the part that cannot be answered, beside the Lookup (boards n4, n20), or null.
  refusal: Refusal | null;
  onAsk: (words: string) => void;
  addRecalculated: Chat['addRecalculated'];
}

// The refusal's first offer, else "길찾기" or "만나기" when the Lookup has it.
export function lookupMainOf(lookup: Lookup, refusal: Refusal | null): ButtonOffer | GuideAction | MeetAction | null {
  return refusal?.offers.find(isButton) ?? mainActionOf(lookup);
}

// A refusal's second offer beside a Lookup, at the row's left; its third and later stand in the card as rows "… ›"
// (P05 ticket 116; before, every offer after the first was dropped).
export function lookupSecondaryOf(refusal: Refusal | null): ButtonOffer | null {
  return refusal?.offers.filter(isButton)[1] ?? null;
}

function moreOffersOf(refusal: Refusal | null): ButtonOffer[] {
  return refusal?.offers.filter(isButton).slice(2) ?? [];
}

type MainArgs = Pick<LookupCardProps, 'lookup' | 'shown' | 'refusal' | 'onAsk' | 'addRecalculated'>;

// The Lookup's main button, in its card or beside the input. Its directions read "길찾기" (`ROUTE_BUTTON`), whatever the Lookup.
export function useLookupMain({ lookup, shown, refusal, onAsk, addRecalculated }: MainArgs): MainButton | null {
  const meet = useLookupMeet(lookup, addRecalculated);
  const main = lookupMainOf(lookup, refusal);
  if (main === null) {
    return null;
  }
  if (main.kind === 'meet') {
    return {
      label: MEET,
      onPress: () => {
        meet(main.userId);
      },
    };
  }
  if (main.kind === 'guide') {
    return {
      label: ROUTE_BUTTON,
      onPress: pressedAs('route', () => {
        shown.guide(main);
      }),
    };
  }
  return {
    label: main.label,
    onPress: () => {
      pressOffer(main, onAsk);
    },
  };
}

// The Lookup's `ask` actions, none beside a refusal, whose offers stand in their place.
function asksOf({ lookup, refusal }: LookupCardProps): AskAction[] {
  return refusal === null ? lookup.actions.filter((action): action is AskAction => action.kind === 'ask') : [];
}

// "만나기" of a Friend Lookup, whose pill names the Friend as the friend list does, or as the Lookup's chip does.
function useLookupMeet(lookup: Lookup, addRecalculated: Chat['addRecalculated']): (userId: string) => void {
  const main = mainActionOf(lookup);
  const userId = main?.kind === 'meet' ? main.userId : null;
  const chip = lookup.chips.find((one) => one.userId !== null && one.userId === userId);
  const name = useFriendProfile(userId)?.friend.name ?? chip?.text ?? '';
  return useMeetAsk(addRecalculated, name).ask;
}

// A Lookup in the answer frame's card, as a Plan's card without its arrows and "이대로 초대": its chips, its two lines,
// the basis while open, the band without handles when a time matters, then its `ask` actions. Its main button stands
// in the row over the input (`answerActionOf`; P05 ticket 116: a day's too). Beside a refusal, the refusal's lines
// stand in place of the Lookup's, its first two offers in the row, and the rest as rows "… ›". A menu question's
// Restaurant that cannot be done now shows its menu as a place opened from a meal answer's list, in place of the
// chips, the lines, and the basis (P04 ticket 72).
export function LookupCard(props: LookupCardProps): ReactElement {
  const { lookup, shown, refusal } = props;
  const { basisOpen, toggleBasis } = shown;
  if (lookup.menuView !== undefined && refusal === null) {
    return (
      <View style={styles.card} testID="lookup-card">
        <MenuViewCard view={lookup.menuView} />
        <Asks asks={asksOf(props)} onAsk={props.onAsk} />
      </View>
    );
  }
  return (
    <View style={styles.card} testID="lookup-card">
      <Chips basis={lookup.basis.length === 0 ? null : { open: basisOpen, toggle: toggleBasis }} chips={lookup.chips} />
      <AnswerLines lines={refusal?.lines ?? lookup.lines} refusal={refusal?.lines.length ?? 0} />
      {basisOpen ? (
        <View style={styles.basis}>
          {lookup.basis.map((line) => (
            <Text key={line} style={styles.basisLine}>
              {line}
            </Text>
          ))}
        </View>
      ) : null}
      <CardNote note={lookup.note} />
      <Asks asks={asksOf(props)} onAsk={props.onAsk} />
      {moreOffersOf(refusal).map((offer) => (
        <ActionRow
          action={{
            label: offer.label,
            onPress: () => {
              pressOffer(offer, props.onAsk);
            },
          }}
          key={offer.label}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  corner: { flexDirection: 'row', alignItems: 'center', gap: 2, height: CHIP_HEIGHT },
  cornerLabel: { ...text.label, color: color.blue600 },
  pressed: { opacity: 0.6 },
  basis: { gap: space[1] },
  basisLine: { ...text.body, color: color.inkMuted },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
