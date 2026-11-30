/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Fragment, type ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { TutorialRow, TutorialSpot } from '@/api/tutorial-types';
import { color, font, Icon, radius, space, type TutorialCategoryTone, tutorialTone } from '@/design-system';
import { ROUTE_BUTTON } from '@/features/map/route-words';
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

function RowLine({
  row,
  at,
  last,
  tone,
}: {
  row: TutorialRow;
  at: number;
  last: boolean;
  tone: TutorialCategoryTone;
}): ReactElement {
  const { url } = row;
  const words = (
    <>
      <RoundGlyph
        height={NUMBER}
        style={[styles.number, last ? { backgroundColor: tone.ink, color: color.onPrimary } : styles.numberIdle]}
        width={NUMBER}
      >
        {String(at + 1)}
      </RoundGlyph>
      {url === undefined ? null : <Icon color={tutorialTone.link} name="globe" size={16} />}
      <Text style={[styles.rowWords, url !== undefined && styles.rowLink]}>{row.words}</Text>
      {row.note === undefined ? null : <Text style={[styles.note, { color: tone.ink }]}>{row.note}</Text>}
    </>
  );
  const look = [styles.row, last ? { borderWidth: 2, borderColor: tone.ink } : styles.rowIdle];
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
export function Rows({ rows, tone }: { rows: readonly TutorialRow[]; tone: TutorialCategoryTone }): ReactElement {
  return (
    <View accessibilityLabel="누르는 순서" style={styles.rows}>
      {rows.map((row, at) => (
        <Fragment key={`${row.words}-${String(at)}`}>
          {at === 0 ? null : <View style={styles.joint} />}
          <RowLine at={at} last={at === rows.length - 1} row={row} tone={tone} />
        </Fragment>
      ))}
    </View>
  );
}

interface SpotsProps {
  spots: readonly TutorialSpot[];
  shown: number;
  tone: TutorialCategoryTone;
  onPick: (spot: number) => void;
}

// The places of a step with several: a chip each, the shown one filled; a dashed one has no pin on the map.
export function Spots({ spots, shown, tone, onPick }: SpotsProps): ReactElement {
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
              on
                ? { backgroundColor: tone.ink }
                : { ...styles.spotOff, borderStyle: spot.place === undefined ? 'dashed' : 'solid' },
            ]}
          >
            <Text style={[styles.spotWords, { color: on ? color.onPrimary : tone.ink }]}>{spot.name}</Text>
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

// 길찾기 as a row in the guide's sheet, in a link's look, when the footer's cell holds the step's own first button.
export function RouteRow({ place, onPress }: { place: string; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel={ROUTE_BUTTON} accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Icon color={color.snuBlue} name="route" size={20} />
      <Text numberOfLines={1} style={styles.linkWords}>
        {ROUTE_BUTTON}
      </Text>
      <Text numberOfLines={1} style={styles.linkHost}>
        {place}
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
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  spot: {
    justifyContent: 'center',
    minHeight: 32,
    paddingVertical: space[1],
    paddingHorizontal: space[3],
    borderRadius: radius.full,
  },
  spotOff: { borderWidth: 1, borderColor: color.borderStrong },
  spotWords: { fontFamily: font.bold, fontSize: 13, lineHeight: 18 },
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
