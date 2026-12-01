/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Fragment, type ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { TutorialRow, TutorialSpot } from '@/api/tutorial-types';
import { color, font, Icon, radius, space, tutorialTone } from '@/design-system';
import { openSite } from './web-links';
import { RoundGlyph } from '@/design-system/round-number';

// The parts of a guide's bubble (the canvas's `MainTut*` boards): the paragraphs, the online step's rows, the chips,
// the spots' chips, the link button and the step's buttons. A place's facts are `guide-facts.tsx`'s.

const NUMBER = 22;

// Paragraphs over a step, a line under them.
export function About({ paragraphs }: { paragraphs: readonly string[] }): ReactElement {
  return (
    <View style={styles.about}>
      {paragraphs.map((paragraph) => (
        <Text key={paragraph} style={styles.aboutWords}>
          {paragraph}
        </Text>
      ))}
    </View>
  );
}

function RowLine({ row, at, last }: { row: TutorialRow; at: number; last: boolean }): ReactElement {
  const { url } = row;
  const words = (
    <>
      <RoundGlyph height={NUMBER} style={[styles.number, last ? styles.numberLast : styles.numberIdle]} width={NUMBER}>
        {String(at + 1)}
      </RoundGlyph>
      {url === undefined ? null : <Icon color={tutorialTone.link} name="globe" size={16} />}
      <Text style={[styles.rowWords, url !== undefined && styles.rowLink]}>{row.words}</Text>
      {row.note === undefined ? null : <Text style={styles.note}>{row.note}</Text>}
    </>
  );
  const look = [styles.row, last ? styles.rowLast : styles.rowIdle];
  return url === undefined ? (
    <View style={look}>{words}</View>
  ) : (
    <Pressable
      accessibilityLabel={`${row.words} (외부 사이트)`}
      accessibilityRole="link"
      onPress={() => {
        openSite(url);
      }}
      style={look}
    >
      {words}
    </Pressable>
  );
}

// An online step: each press in order, numbered, joined by a line; the last one outlined.
export function Rows({ rows }: { rows: readonly TutorialRow[] }): ReactElement {
  return (
    <View accessibilityLabel="누르는 순서" style={styles.rows}>
      {rows.map((row, at) => (
        <Fragment key={`${row.words}-${String(at)}`}>
          {at === 0 ? null : <View style={styles.joint} />}
          <RowLine at={at} last={at === rows.length - 1} row={row} />
        </Fragment>
      ))}
    </View>
  );
}

interface SpotsProps {
  spots: readonly TutorialSpot[];
  shown: number;
  onPick: (spot: number) => void;
}

// The places of a step with several: a chip each, the shown one filled; a dashed one has no pin on the map.
export function Spots({ spots, shown, onPick }: SpotsProps): ReactElement {
  return (
    <View accessibilityLabel="장소" style={styles.wrap}>
      {spots.map((spot, at) => {
        const on = at === shown;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            key={spot.name}
            onPress={() => {
              onPick(at);
            }}
            style={[
              styles.spot,
              on ? styles.spotOn : { ...styles.spotOff, borderStyle: spot.place === undefined ? 'dashed' : 'solid' },
            ]}
          >
            <Text style={[styles.spotWords, on ? styles.spotWordsOn : styles.spotWordsOff]}>{spot.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// "my.snu.ac.kr" of "https://my.snu.ac.kr/…".
function hostOf(url: string): string {
  return url.replace(/^https?:\/\//u, '').split('/')[0] ?? url;
}

// The big link of a step done on a site, with the site's host at its right.
export function LinkButton({ words, url }: { words: string; url: string }): ReactElement {
  return (
    <Pressable
      accessibilityLabel={`${words} (외부 사이트)`}
      accessibilityRole="link"
      onPress={() => {
        openSite(url);
      }}
      style={styles.link}
    >
      <Icon color={color.snuBlue} name="globe" size={20} />
      <Text numberOfLines={1} style={styles.linkWords}>
        {words}
      </Text>
      <Text numberOfLines={1} style={styles.linkHost}>
        {hostOf(url)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  about: { gap: 6, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: color.border },
  aboutWords: { fontFamily: font.medium, fontSize: 14, lineHeight: 21, color: color.inkMuted },
  rows: { padding: 10, borderRadius: 14, backgroundColor: tutorialTone.rowsGround },
  joint: { width: 2, height: space[2], marginLeft: 15, backgroundColor: tutorialTone.rowsLine },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 36,
    paddingVertical: 6,
    paddingRight: 10,
    paddingLeft: 6,
    borderRadius: 10,
    backgroundColor: color.surface,
  },
  rowIdle: { boxShadow: '0 1px 2px rgba(14, 19, 48, 0.08)' },
  number: { overflow: 'hidden', borderRadius: 7, fontFamily: font.bold, fontSize: 11 },
  numberIdle: { backgroundColor: tutorialTone.idle, color: color.inkMuted },
  // The last press of an online step, which does it: navy, as what is pressed is (P06 ticket 146).
  numberLast: { backgroundColor: color.snuBlue, color: color.onPrimary },
  rowLast: { borderWidth: 2, borderColor: color.snuBlue },
  rowWords: { flex: 1, fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: color.ink },
  rowLink: { color: tutorialTone.link, textDecorationLine: 'underline' },
  note: {
    overflow: 'hidden',
    paddingVertical: 2,
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
    backgroundColor: color.blue100,
    fontFamily: font.bold,
    fontSize: 11,
    lineHeight: 16,
    color: color.snuBlue,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  spot: {
    justifyContent: 'center',
    minHeight: 32,
    paddingVertical: space[1],
    paddingHorizontal: space[3],
    borderRadius: radius.full,
  },
  // The shown spot as the chosen step tab is: pale blue with navy words (P06 ticket 146).
  spotOn: { backgroundColor: color.blue100 },
  spotOff: { borderWidth: 1, borderColor: color.borderStrong },
  spotWords: { fontFamily: font.bold, fontSize: 13, lineHeight: 18 },
  spotWordsOn: { color: color.snuBlue },
  spotWordsOff: { color: color.inkMuted },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 48,
    paddingVertical: space[2],
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: color.borderStrong,
    borderRadius: radius.md,
    backgroundColor: color.surface,
  },
  linkWords: { flex: 1, fontFamily: font.semiBold, fontSize: 15, lineHeight: 20, color: color.snuBlue },
  linkHost: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.inkMuted },
});
