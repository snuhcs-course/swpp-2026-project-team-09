/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Redirect } from 'expo-router';
import type { ReactElement } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatars, Badges, ButtonRows, Buttons, Chips, Icons, MapPins } from '@/catalogue/basics';
import { BottomNavs, ChatInputs, Dialogs, EventCards, TextFields, Toasts } from '@/catalogue/composites';
import { GlassLayer } from '@/catalogue/glass';
import { AppBars, ChoiceGrids, Filters, FullScreenPanels, ListRows, Panels, States } from '@/catalogue/screens';
import { color, space, text } from '@/design-system';

// Every shared component in every variant, to compare with the design system's own previews. For developers: a
// released app has no way here.
export default function CatalogueScreen(): ReactElement {
  if (!__DEV__) {
    return <Redirect href="/" />;
  }
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>SNU Now 디자인 시스템</Text>
        <Icons />
        <Buttons />
        <ButtonRows />
        <Chips />
        <Badges />
        <Avatars />
        <MapPins />
        <EventCards />
        <TextFields />
        <ChatInputs />
        <BottomNavs />
        <Dialogs />
        <Toasts />
        <AppBars />
        <FullScreenPanels />
        <Panels />
        <GlassLayer />
        <Filters />
        <ListRows />
        <ChoiceGrids />
        <States />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  content: { gap: space[8], padding: space[4], paddingBottom: space[10] },
  heading: { ...text.titleLg, color: color.snuBlue },
});
