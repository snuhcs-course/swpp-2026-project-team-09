/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { CardFact } from '@/api/lookup-types';
import { color, font, Icon, size, space, text } from '@/design-system';
import { RouteLink } from './route-link';

// The fact lines of the main server's card of a pressed building or face (`LookupCard.facts`), in its order, each
// with its icon, the strong one in bold. A Friend's line ends with "›" and opens that Friend's card.

interface FactsProps {
  facts: readonly CardFact[];
  // Left out, a Friend's line opens nothing, as on a Friend's own card.
  onFriend?: (userId: string) => void;
  // "길찾기 ›" at the end of the place line: the line of the way there, else the first; a line of its own without facts.
  onRoute?: () => void;
}

// The fact whose line holds "길찾기 ›": the way there's, else the first that is not a Friend's (a Friend's line is a
// press of its own, which the link must not stand inside); -1 for none.
function placeFactOf(facts: readonly CardFact[]): number {
  const way = facts.findIndex(({ icon }) => icon === 'route');
  return way >= 0 ? way : facts.findIndex(({ userId }) => userId === null);
}

function Fact({ fact, onFriend, onRoute }: { fact: CardFact } & FactsPropsOf): ReactElement {
  const { icon, text: words, strong, userId } = fact;
  const parts = (
    <>
      <Icon color={color.inkMuted} name={icon} size={16} />
      <Text numberOfLines={onRoute === undefined ? undefined : 1} style={[styles.words, strong && styles.strong]}>
        {words}
      </Text>
      {onRoute === undefined ? null : <RouteLink onPress={onRoute} />}
    </>
  );
  if (onRoute !== undefined) {
    // Not one element for a screen reader: the link inside is a button of its own.
    return (
      <View accessibilityLabel={words} style={styles.line} testID="card-fact">
        {parts}
      </View>
    );
  }
  if (userId === null || onFriend === undefined) {
    return (
      <View accessibilityLabel={words} accessible style={styles.line} testID="card-fact">
        {parts}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityLabel={words}
      accessibilityRole="button"
      onPress={() => {
        onFriend(userId);
      }}
      style={({ pressed }) => [styles.line, styles.friend, pressed && styles.pressed]}
      testID="card-fact"
    >
      {parts}
      <Text style={styles.more}>›</Text>
    </Pressable>
  );
}

type FactsPropsOf = Pick<FactsProps, 'onFriend' | 'onRoute'>;

export function CardFacts({ facts, onFriend, onRoute }: FactsProps): ReactElement {
  const routed = onRoute === undefined ? -1 : placeFactOf(facts);
  return (
    <View style={styles.facts}>
      {routed < 0 && onRoute !== undefined ? (
        <View style={styles.line}>
          <RouteLink onPress={onRoute} />
        </View>
      ) : null}
      {facts.map((fact, index) => (
        <Fact
          fact={fact}
          key={`${fact.icon}:${fact.text}`}
          onFriend={onFriend}
          onRoute={index === routed ? onRoute : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  facts: { gap: space[1] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  friend: { minHeight: size.touchMin },
  pressed: { opacity: 0.6 },
  words: { ...text.body, flexShrink: 1, color: color.inkMuted },
  strong: { fontFamily: font.bold, color: color.ink },
  more: { ...text.body, color: color.inkMuted },
});
