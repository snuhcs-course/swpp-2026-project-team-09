/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createContext } from 'react';

// What lies behind a surface the shared parts draw, such as a sheet: the map, through which glass is drawn, or a list
// or a screen, over which a surface is opaque (P06-183). The map's screen, and what lies on glass over it, give `map`.
export type Behind = 'map' | 'screen';

export const SurfaceBehind = createContext<Behind>('screen');
