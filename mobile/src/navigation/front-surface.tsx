/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useSegments } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { type Behind, SurfaceBehind } from '@/design-system';

// What lies behind a part the app draws over every screen, such as the push question: the map while the map tab is in
// front, else a list or a screen (P06-183, P06-186).
export function behindOf(segments: readonly string[]): Behind {
  return segments[1] === '(tabs)' && (segments[2] ?? 'main') === 'main' ? 'map' : 'screen';
}

// For a sheet the app opens over whatever screen is in front: glass over the map, opaque elsewhere, as a screen's own.
export function FrontSurface({ children }: { children: ReactNode }): ReactElement {
  const segments: readonly string[] = useSegments();
  return <SurfaceBehind value={behindOf(segments)}>{children}</SurfaceBehind>;
}
