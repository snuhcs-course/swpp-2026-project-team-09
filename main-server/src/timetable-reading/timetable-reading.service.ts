/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { HttpException, HttpStatus, Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { causeOf, type Model } from '../assistant/adapter.js';
import { koreaDate } from '../assistant/korea-time.js';
import { ModelPort } from '../assistant/model-port.js';
import { REDIS } from '../common/redis.module.js';
import { type Settings } from '../common/settings.js';
import { CLOCK, type Clock } from '../quests/clock.js';
import { LETTERS, type Weekday } from './labels.js';
import { pictureGrid, type PictureGrid } from './picture-grid.js';
import { checkedReading, type LeftOut, MOST_BLOCKS, servedLeftOut, type TimetableReading } from './reading-checks.js';
import { leftOutLine, readingLogger } from './reading-log.js';
import { blocksAnswer, listedBlocks, nearMissGroups, withSecondLook } from './second-look.js';
import { UnreadableImageException } from './unreadable-image.exception.js';
import { type GridFound } from './grid-mapping.js';
import { DEFAULT_GRID_OPTIONS, type GridOptions, readGrid } from './grid-reading.js';
import {
  askForBlockText,
  askForTimetable,
  callBudget,
  type ListedBlock,
  type ModelAnswer,
  type ReadingLimits,
  type TimetableImage,
} from './reading-model.js';

// A class block the phone found on the picture: its day, its 24-hour times and its fill colour; when it fades, its
// `end` is where its colour ends, and the model reads the true end.
export interface FoundBlock {
  weekday: Weekday;
  start: string;
  end: string;
  colour: [number, number, number] | null;
  fades?: boolean;
}

// P15-52: reads a timetable screenshot with the model of the key `llm.key` names, and checks what it read. The picture
// lives only in this request: it is sent to the model and neither stored nor logged, nor is what the model read.

// A day's count outlives its day in Korea, whatever the server's clock, and is then dropped.
const COUNT_LIFETIME_SECONDS = 2 * 24 * 60 * 60;

// The largest picture the model takes, 5 MB (the Anthropic API's limit for one image).
export const MOST_IMAGE_BYTES = 5 * 1024 * 1024;

// The picture's kind by its first bytes: what Claude reads (PNG, JPEG, WebP, GIF). Null for anything else, such as
// HEIC, which is refused as unreadable.
export function imageTypeOf(bytes: Uint8Array): string | null {
  const starts = (...values: number[]): boolean => values.every((value, index) => bytes[index] === value);
  if (starts(0x89, 0x50, 0x4e, 0x47)) {
    return 'image/png';
  }
  if (starts(0xff, 0xd8, 0xff)) {
    return 'image/jpeg';
  }
  if (starts(0x47, 0x49, 0x46, 0x38)) {
    return 'image/gif';
  }
  const webp = String.fromCodePoint(...bytes.subarray(8, 12));
  return starts(0x52, 0x49, 0x46, 0x46) && webp === 'WEBP' ? 'image/webp' : null;
}

// The reading as the route answers it: whether the blocks were placed on the grid the phone sent (`usedGrid`), so that
// the phone counts the blocks it kept back only then; on the whole picture's reading the model saw those itself.
// With it, where the server's time went, in milliseconds (P06 ticket 213): finding the blocks on the picture (0 when the
// phone sent them), the model's calls, and the checks and grouping. For the phone's own timing log; nothing of the
// picture.
export interface ReadingTimes {
  findingMs: number;
  modelMs: number;
  checksMs: number;
}

export type ServedReading = (
  (Extract<TimetableReading, { kind: 'read' }> & { usedGrid: boolean }) | Extract<TimetableReading, { kind: 'none' }>
) & { times: ReadingTimes };

@Injectable()
export class TimetableReadingService {
  private readonly logger = new Logger(TimetableReadingService.name);
  private readonly daily: number;
  private readonly limits: ReadingLimits;

  constructor(
    private readonly models: ModelPort,
    @Inject(REDIS) private readonly redis: Redis,
    @Inject(CLOCK) private readonly clock: Clock,
    settings: ConfigService<Settings, true>,
  ) {
    this.daily = settings.get('TIMETABLE_READING_DAILY', { infer: true });
    // One deadline over the whole reading, the server's finding of the blocks included, under the phone's own (25 s,
    // `timetable-reading-client.ts`), so that no model call starts after the phone has given up.
    this.limits = {
      timeoutMs: settings.get('TIMETABLE_READING_TIMEOUT_MS', { infer: true }),
      maxOutputTokens: settings.get('TIMETABLE_READING_MAX_OUTPUT_TOKENS', { infer: true }),
    };
  }

  // The classes on the picture, or why not: 422 for a picture the model cannot take, 429 once the User's readings of
  // the day are used up, 503 when the model cannot read now. The blocks are the phone's when it sent them (an app
  // before P06 ticket 213), else the server finds them on the picture; `findOnServer` has the server find them even
  // when the phone sent its own, for the evaluation's paired comparison.
  async read(userId: string, base64: string, sent: GridFound | null, findOnServer = false): Promise<ServedReading> {
    const bytes = Buffer.from(base64, 'base64');
    const mediaType = imageTypeOf(bytes);
    if (mediaType === null || bytes.length > MOST_IMAGE_BYTES) {
      throw new UnreadableImageException();
    }
    const chosen = this.models.chosen();
    if (chosen === null) {
      this.logger.warn('A timetable was not read: the server has no key by the name llm.key gives');
      throw unavailable();
    }
    await this.countReading(userId);
    try {
      const limits = { ...this.limits, signal: AbortSignal.timeout(this.limits.timeoutMs) };
      const started = performance.now();
      const found = sent === null || findOnServer ? await this.foundOnServer(bytes) : null;
      const grid = found === null ? (findOnServer ? null : sent) : found.grid;
      const finding = performance.now();
      const { answer, mapped } = await readAnswer(chosen.model, { data: bytes, mediaType }, { grid }, limits);
      const modelled = performance.now();
      // On the grid the answer's blocks are the grid's, in its order: its times placed from the pixels, its sides
      // its own (PR 811's review).
      const placed = mapped === true;
      const sides = placed ? (grid?.blocks ?? []).map(({ side }) => side) : [];
      const checked = checkedReading(answer, { placed, sides });
      // The blocks the server found and did not send are counted with what was left out, on the grid alone: on the
      // whole picture's reading the model saw them itself.
      const reading =
        checked.kind === 'read' && placed && found !== null
          ? { ...checked, leftOut: [...checked.leftOut, ...skippedLeftOut(found)] }
          : checked;
      const times: ReadingTimes = {
        findingMs: Math.round(finding - started),
        modelMs: Math.round(modelled - finding),
        checksMs: Math.round(performance.now() - modelled),
      };
      const whose = found === null ? "the phone's grid" : "the server's grid";
      const how = grid === null ? 'the whole picture' : mapped === true ? whose : `${whose}, its mapping refused`;
      this.logReading(reading, how, times);
      return reading.kind === 'read'
        ? { ...reading, leftOut: servedLeftOut(reading.leftOut), usedGrid: mapped === true, times }
        : { ...reading, times };
    } catch (error) {
      this.logger.warn(`A timetable was not read: ${causeOf(error)}`);
      throw unavailable();
    }
  }

  // One more reading of the User's day, refused with 429 past the daily limit.
  private async countReading(userId: string): Promise<void> {
    const key = `timetable-readings:${userId}:${koreaDate(this.clock.now())}`;
    const count = await this.redis.incr(key);
    await this.redis.expire(key, COUNT_LIFETIME_SECONDS);
    if (count > this.daily) {
      this.logger.log(`A User reached the daily limit of ${this.daily} timetable readings`);
      throw new HttpException("Today's timetable readings are used up", HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  // Each block left out as a WARN line, and the reading's summary: what it was read from, its counts and where the time
  // went. Anything left out makes the summary a warning too (P05 ticket 90).
  private logReading(reading: TimetableReading, how: string, { findingMs, modelMs, checksMs }: ReadingTimes): void {
    const times = `finding ${findingMs} ms, model ${modelMs} ms, checks ${checksMs} ms`;
    const counts =
      reading.kind === 'read'
        ? `${reading.classes.length} classes, ${reading.leftOut.length} blocks left out`
        : 'no timetable';
    const leftOut = reading.kind === 'read' ? reading.leftOut : [];
    for (const one of leftOut) {
      this.logger.warn(leftOutLine(one));
    }
    const summary = `A timetable was read from ${how}: ${counts}; ${times}`;
    if (leftOut.length > 0) {
      this.logger.warn(summary);
    } else {
      this.logger.log(summary);
    }
  }

  // The blocks the server finds on the picture, or null: none found, or a picture that cannot be decoded, which the
  // model may still read whole.
  private async foundOnServer(bytes: Uint8Array): Promise<PictureGrid | null> {
    try {
      return await pictureGrid(bytes, MOST_BLOCKS);
    } catch (error) {
      this.logger.warn(`A timetable's blocks were not found: the picture was not decoded. ${causeOf(error)}`);
      return null;
    }
  }
}

function skippedLeftOut({ skipped }: PictureGrid): LeftOut[] {
  return skipped.map(({ reason }) => ({ weekday: null, name: '', start: null, end: null, reason }));
}

function unavailable(): ServiceUnavailableException {
  return new ServiceUnavailableException('The timetable cannot be read now');
}

// What the phone found on the picture, if anything: the label-free grid (the design), or blocks with days and times
// placed from ML Kit's labels (the earlier design, kept for the experiment's comparison).
export interface Found {
  grid?: GridFound | null;
  blocks?: readonly FoundBlock[] | null;
}

// The model's first reading, as an answer of the whole picture's shape, and the blocks as listed for a second look.
async function firstReading(
  model: Model,
  image: TimetableImage,
  { grid, blocks }: Found,
  limits: ReadingLimits,
  options: GridOptions,
): Promise<{ answer: ModelAnswer; listed: (ListedBlock | null)[]; mapped: boolean | null; raw: unknown }> {
  if (grid !== undefined && grid !== null && grid.blocks.length > 0) {
    const reading = await readGrid(model, image, grid, limits, options);
    if (reading !== null) {
      return { ...reading, mapped: true };
    }
    const whole = (await askForTimetable(model, image, limits)).answer;
    return { answer: whole, listed: listedBlocks(whole), mapped: false, raw: { whole } };
  }
  if (blocks !== undefined && blocks !== null && blocks.length > 0) {
    const sent = blocks.map(({ weekday, start, end, fades }) => ({ day: LETTERS[weekday], start, end, fades }));
    const text = (await askForBlockText(model, image, sent, limits)).answer;
    return { answer: blocksAnswer(sent, text), listed: sent, mapped: null, raw: text };
  }
  const answer = (await askForTimetable(model, image, limits)).answer;
  return { answer, listed: listedBlocks(answer), mapped: null, raw: answer };
}

// What the model reads: the found blocks' text, days and rough times when the phone sent its grid (the code then
// places them from the pixels), else the whole picture; then a second look at the blocks whose names are near misses
// of each other (one or two characters apart, of one colour), so that one class read slightly differently on two days
// is read again, on its own, rather than merged or split by a guess. `mapped` says whether the grid's mapping held;
// `raw` is the model's first answer as it came, for the experiment's records.
export async function readAnswer(
  model: Model,
  image: TimetableImage,
  found: Found,
  given: ReadingLimits,
  options: GridOptions = DEFAULT_GRID_OPTIONS,
): Promise<{ answer: ModelAnswer; mapped: boolean | null; raw: unknown }> {
  // Every call of this reading counts towards one bound (MOST_MODEL_CALLS), whatever the phone sent.
  const limits = { ...given, budget: given.budget ?? callBudget() };
  const { answer, listed, mapped, raw } = await firstReading(model, image, found, limits, options);
  // The phone's colours belong to the answer's blocks only where the answer is on those blocks, in their order: the
  // placed grid, or the blocks sent. On the whole picture's fallback the model's blocks are its own, so no colour is
  // given, and near-equal names are looked at again on their names alone (P15-52 review).
  const colours = mapped === true ? (found.grid?.blocks ?? []) : mapped === null ? (found.blocks ?? []) : [];
  const groups = nearMissGroups(
    answer.blocks.map((block, index) => ({ name: block.name, colour: colours[index]?.colour ?? null })),
  );
  const indexes = groups.flat().filter((index) => (listed[index] ?? null) !== null);
  if (indexes.length === 0) {
    return { answer, mapped, raw };
  }
  const again = indexes.flatMap((index) => {
    const one = listed[index] ?? null;
    return one === null ? [] : [one];
  });
  // A failed second look keeps the first reading as read, the near-miss names as the first look read them: neither
  // merged nor split by a guess, and not left out (P05 ticket 92).
  const second = await askForBlockText(model, image, again, limits).then(
    (call) => call.answer,
    (error: unknown) => {
      readingLogger.warn(
        `A timetable reading's second look failed; blocks of near-equal names kept as first read: ${again.length}. ${causeOf(error)}`,
      );
      return null;
    },
  );
  return {
    answer: second === null ? answer : withSecondLook(answer, indexes, second),
    mapped,
    raw,
  };
}
