/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useIsFocused } from 'expo-router';
import { type ReactElement, useEffect, useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { color, font, Icon, radius, shadow, space } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { clearStanding, endVisit, returnFromVisit, useStandingCard, useVisitPill } from '@/navigation/map-visit';
import { CARD, mapInset, type Room } from './layout';
import type { QuestScene } from './use-quest-scene';
import type { RecruitingScene } from './use-recruiting-scene';
import type { Selection } from './use-selection';

export interface MapVisit {
  // "행사로 돌아가기" while a visit is on and its card or scene is open; null otherwise.
  pill: string | null;
  goBack: () => void;
}

interface Shown {
  card: string | null;
  scene: boolean;
}

// A visit ends once nothing it opened is left open, or another card takes the open one's place; a scene between a card
// and its card again is part of it.
function useVisitEnds(pill: string | null, { card, scene }: Shown): void {
  const seen = useRef(false);
  const last = useRef<string | null>(null);
  const open = card !== null || scene;
  useEffect(() => {
    if (pill === null) {
      seen.current = false;
      last.current = null;
      return;
    }
    if (seen.current && !open) {
      endVisit();
    } else if (last.current !== null && card !== null && card !== last.current) {
      endVisit();
    }
    seen.current ||= open;
    if (card !== null) {
      last.current = card;
    }
  }, [pill, open, card]);
}

// The card that stood for the visit leaves the map once it was open and closed, but not for its own scene.
function useStandingLeaves({ card, scene }: Shown): void {
  const standing = useStandingCard();
  const seenOf = useRef<string | null>(null);
  useEffect(() => {
    if (standing === null) {
      seenOf.current = null;
      return;
    }
    if (card === standing) {
      seenOf.current = standing;
    } else if (seenOf.current === standing && !scene) {
      clearStanding();
    }
  }, [standing, card, scene]);
}

// A visit to the map (P06-206), on the main screen: the pill back to where the User came from while its card or scene
// is open, which Android's back button presses too while a card is open, or a scene that no card opened; a scene
// opened from a card goes back to it first. Going back closes what the visit opened.
export function useMapVisit(
  selection: Pick<Selection, 'selected' | 'close'>,
  scene: Pick<QuestScene, 'shown' | 'fromCard' | 'dismiss'>,
  recruiting: Pick<RecruitingScene, 'shown' | 'dismiss'>,
): MapVisit {
  const words = useVisitPill();
  const shown = { card: selection.selected?.id ?? null, scene: scene.shown || recruiting.shown };
  useVisitEnds(words, shown);
  useStandingLeaves(shown);
  const open = shown.card !== null || shown.scene;
  const goBack = (): void => {
    returnFromVisit();
    scene.dismiss();
    recruiting.dismiss();
    selection.close();
  };
  const focused = useIsFocused();
  const backTakes = shown.card !== null || (scene.shown && !scene.fromCard);
  useBackToClose(words !== null && focused && backTakes, goBack, { edge: false });
  return { pill: words !== null && open ? words : null, goBack };
}

// "‹ 행사로 돌아가기": just above the open card or scene.
export function VisitPill({ visit, room }: { visit: MapVisit; room: Room }): ReactElement | null {
  if (visit.pill === null) {
    return null;
  }
  return (
    <Pressable
      accessibilityLabel={visit.pill}
      accessibilityRole="button"
      onPress={visit.goBack}
      style={({ pressed }) => [styles.pill, { bottom: mapInset(room).bottom + space[2] }, pressed && styles.pressed]}
      testID="visit-pill"
    >
      <Icon color={color.snuBlue} name="chevronLeft" size={16} />
      <Text numberOfLines={1} style={styles.words}>
        {visit.pill}
      </Text>
    </Pressable>
  );
}

const PILL_HEIGHT = 36;

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    left: CARD.side,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: PILL_HEIGHT,
    paddingRight: 14,
    paddingLeft: 10,
    borderWidth: 1,
    borderColor: color.snuBlue,
    borderRadius: radius.full,
    backgroundColor: color.surface,
    boxShadow: shadow.float,
  },
  pressed: { backgroundColor: color.surfaceSunken },
  words: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: color.snuBlue },
});
