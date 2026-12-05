/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { storyPostId } from '@/api/practice-story';
import type { TourScreen } from '@/features/tour/script';
import { tellTourToMap } from '@/features/tour/to-map';
import { toMap } from '@/features/tour/use-tour';

// The screens a step of the Tour (P09) opens as it starts. A screen above the tabs gives its place to the next, so that
// the Tour leaves no pile of screens behind it.

function go(path: `/${string}`): void {
  if (router.canDismiss()) {
    router.replace(path);
  } else {
    router.push(path);
  }
}

export function openScreen(screen: TourScreen): void {
  if (screen === 'quests') {
    go('/quests');
    return;
  }
  if (screen === 'map') {
    toMap();
    tellTourToMap();
    return;
  }
  // The Quest joined from the 모집글 keeps its id.
  const id = storyPostId();
  if (id !== null) {
    go(screen === 'post' ? `/post/${id}` : `/room/${id}`);
  }
}
