/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Settings } from '../common/settings.js';
import { TopicsRelist } from './topics-relist.js';
import { TopicsStep } from './topics-step.service.js';

// Runs the topics step every TOPICS_TICK_SECONDS; 0 runs it never. While TOPICS_RELIST is on, the re-reading of what
// was given free topics before the list runs after it.
@Injectable()
export class TopicsTimer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TopicsTimer.name);
  private timer: NodeJS.Timeout | undefined;
  private readonly seconds: number;
  private readonly relisting: boolean;

  constructor(
    private readonly step: TopicsStep,
    private readonly relist: TopicsRelist,
    settings: ConfigService<Settings, true>,
  ) {
    this.seconds = settings.get('TOPICS_TICK_SECONDS', { infer: true });
    this.relisting = settings.get('TOPICS_RELIST', { infer: true });
  }

  onModuleInit(): void {
    if (this.seconds > 0) {
      this.timer = setInterval(() => void this.tick(), this.seconds * 1000).unref();
    }
  }

  onModuleDestroy(): void {
    clearInterval(this.timer);
  }

  private async tick(): Promise<void> {
    await this.step.run();
    if (this.relisting) {
      await this.relist.run().catch((error: unknown) => {
        this.logger.warn(`Reading free topics again failed: ${String(error)}`);
      });
    }
  }
}
