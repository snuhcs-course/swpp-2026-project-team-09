/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { locationMissingSchema, locationSchema, tappedSchema } from './answer.dto.js';

// The body of a press on a building or a Friend's face, and where the asker is now.
export const tapSchema = z.strictObject({
  tapped: tappedSchema,
  location: locationSchema,
  locationMissing: locationMissingSchema,
});

export type Tap = z.infer<typeof tapSchema>;
