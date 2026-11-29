/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { tutorialQuery } from '@/api/queries';
import { Button, color, font, Icon, radius, space, text, tutorialTone } from '@/design-system';
import { LIST_ADDRESS } from '../main/tutorial/use-asked-list';

const ROUND = 36;

// The 새내기 가이드 row of 내 정보, for every User whatever the map's pill does (P06 ticket 76): 보기 goes to the map and
// opens the list. It shows nothing of the content, but reads it, so that opening 내 정보 asks again for what the map
// could not read, and the pill comes.
export function TutorialRow(): ReactElement {
  useQuery(tutorialQuery);
  return (
    <View style={styles.row}>
      <View style={styles.round}>
        <Icon color={tutorialTone.ink} name="flag" size={18} />
      </View>
      <View style={styles.words}>
        <Text style={styles.title}>새내기 가이드</Text>
        <Text style={styles.line}>학교생활에 필요한 정보를 모았어요</Text>
      </View>
      <Button
        label="새내기 가이드 보기"
        onPress={() => {
          router.navigate(LIST_ADDRESS);
        }}
        variant="secondary"
      >
        보기
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: tutorialTone.border,
    borderRadius: radius.lg,
    backgroundColor: tutorialTone.ground,
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ROUND,
    height: ROUND,
    borderRadius: radius.full,
    backgroundColor: tutorialTone.round,
  },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.bold, fontSize: 15, lineHeight: 22, color: color.ink },
  line: { ...text.caption, fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
});
