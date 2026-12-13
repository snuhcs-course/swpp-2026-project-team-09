/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server } from 'node:http';
import { vi } from 'vitest';

// A world's Users sign in once, when it is seeded, and an access token lasts an hour, while a run of a world can take
// longer: the 78-minute run of 2026-12-13 lost its last 18 case runs to a 401. The run's app reads a token past its
// hour; nothing else about the token changes.
export function readTokensPastTheirHour(app: INestApplication<Server>): void {
  const jwt = app.get(JwtService, { strict: false });
  const verify = jwt.verifyAsync.bind(jwt);
  vi.spyOn(jwt, 'verifyAsync').mockImplementation((token, verifying) =>
    verify(token, { ...verifying, ignoreExpiration: true }),
  );
}
