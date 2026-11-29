/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { placesQuery } from '@/api/queries';
import type { TutorialLink, TutorialPlace, TutorialQuest } from '@/api/tutorial-types';
import type { Place } from '@/api/types';
import { openSite } from './web-links';
import { color, Glass, Icon, radius, size, space, text, tutorialTone } from '@/design-system';

// A quest's places and its links, opened with expo-web-browser, in one box.

// A place's words: those of a Place of the list by its number, with its floor, or a point's own.
function placeWords(entry: TutorialPlace, places: readonly Place[]): string {
  if ('point' in entry) {
    return entry.label;
  }
  const place = places.find(({ number }) => number === entry.place);
  return entry.label ?? `${place?.name ?? `${entry.place}동`}${entry.floor === undefined ? '' : ` ${entry.floor}층`}`;
}

function PlaceRow({ words, first }: { words: string; first: boolean }): ReactElement {
  return (
    <View style={[styles.place, !first && styles.line]}>
      <Icon color={tutorialTone.ink} name="pin" size={18} />
      <Text style={styles.placeWords}>{words}</Text>
    </View>
  );
}

// A link's row, which opens its site.
function LinkRow({ link, first }: { link: TutorialLink; first: boolean }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`${link.label} 열기`}
      accessibilityRole="button"
      onPress={() => {
        openSite(link.url);
      }}
      style={({ pressed }) => [styles.link, !first && styles.line, pressed && styles.pressed]}
    >
      <Icon color={tutorialTone.link} name="globe" size={18} />
      <Text style={styles.linkWords}>{link.label}</Text>
      <Icon color={tutorialTone.link} name="chevronRight" size={18} />
    </Pressable>
  );
}

// The places and the links in one box: the window's one way to the quest's sites. Nothing for a quest with
// neither.
export function Places({ quest }: { quest: TutorialQuest }): ReactElement | null {
  const places = useQuery(placesQuery).data ?? [];
  if (quest.places.length === 0 && quest.links.length === 0) {
    return null;
  }
  return (
    <Glass level="inner" style={styles.box}>
      {quest.places.map((entry, at) => (
        <PlaceRow first={at === 0} key={placeWords(entry, places)} words={placeWords(entry, places)} />
      ))}
      {quest.links.map((link, at) => (
        <LinkRow first={at === 0 && quest.places.length === 0} key={link.url} link={link} />
      ))}
    </Glass>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', borderWidth: 1, borderColor: color.border, borderRadius: radius.lg },
  line: { borderTopWidth: 1, borderTopColor: color.border },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: size.touchMin,
    paddingVertical: space[2],
    paddingHorizontal: 14,
  },
  placeWords: { ...text.label, flex: 1, color: color.ink },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: size.touchMin,
    paddingVertical: space[2],
    paddingHorizontal: 14,
  },
  linkWords: { ...text.label, flex: 1, color: tutorialTone.link },
  pressed: { backgroundColor: color.blue50 },
});
