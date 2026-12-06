/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { LOG_POLICY } from '../src/common/logger.js';
import { POLICY } from '../src/usage/usage-events.js';
import { allOff } from './gates.js';

// Vitest runs this before each test file (`vitest.config.ts`): every gate of the modules the file imports is off until
// a test turns one on (`gates.ts`).
allOff(POLICY, LOG_POLICY);
