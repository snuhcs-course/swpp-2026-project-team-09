/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBar, color, space, text } from '@/design-system';
import { LEGAL_DOCUMENTS, type LegalDocument, type LegalSection } from './legal-documents';
import { LEGAL_TEXTS } from './legal-texts';

// Back to the screen the document was opened from. Opened by its address alone, there is none: the app starts.
function close(): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

interface SectionsProps {
  sections: readonly LegalSection[];
  bottom: number;
  // The part to open at, which is scrolled to once it is laid out. Unknown or absent, the document opens at its top.
  part: string | undefined;
}

function Sections({ sections, bottom, part }: SectionsProps): ReactElement {
  const scroll = useRef<ScrollView>(null);
  return (
    <ScrollView contentContainerStyle={[styles.text, { paddingBottom: space[6] + bottom }]} ref={scroll}>
      {sections.map(({ heading, paragraphs, part: name }) => (
        <View
          key={heading}
          onLayout={
            name !== undefined && name === part
              ? (event): void => {
                  scroll.current?.scrollTo({ y: event.nativeEvent.layout.y, animated: false });
                }
              : undefined
          }
          style={styles.section}
          testID={name === undefined ? undefined : `legal-part-${name}`}
        >
          <Text accessibilityRole="header" style={styles.heading}>
            {heading}
          </Text>
          {paragraphs.map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

// One legal document on a screen of its own, read before signing in, opened at its top or at one of its parts.
export function LegalScreen({ document, part }: { document: LegalDocument; part?: string }): ReactElement {
  const insets = useSafeAreaInsets();
  const title = LEGAL_DOCUMENTS[document];
  return (
    <View style={styles.screen}>
      <AppBar leave={{ kind: 'close', onPress: close }} title={title} />
      <Sections bottom={insets.bottom} part={part} sections={LEGAL_TEXTS[document]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  text: { gap: space[6], padding: space[5] },
  section: { gap: space[2] },
  heading: { ...text.title, color: color.ink },
  paragraph: { ...text.body, color: color.inkMuted },
});
