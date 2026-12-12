/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Module } from '@nestjs/common';
import { UsageModule } from '../usage/usage.module.js';
import { FETCH_EXPO } from './expo-push.js';
import { PushController } from './push.controller.js';
import { PushService } from './push.service.js';

@Module({
  imports: [UsageModule],
  controllers: [PushController],
  providers: [PushService, { provide: FETCH_EXPO, useValue: fetch }],
  exports: [PushService],
})
export class PushModule {}
