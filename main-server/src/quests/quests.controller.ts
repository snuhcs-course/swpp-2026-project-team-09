/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Idempotent } from '@nestjs/idempotency';
import { z } from 'zod';
import { CurrentUser, type SignedInUser } from '../common/current-user.decorator.js';
import { QuestBoard } from '../generated/prisma/client.js';
import {
  type AttendDto,
  attendSchema,
  type HolderNoteBody,
  holderNoteSchema,
  type MakeQuestDto,
  makeQuestSchema,
  type SubQuestContentDto,
  subQuestContentSchema,
  type UpdateQuestDto,
  updateQuestSchema,
  type UserIdDto,
  userIdSchema,
} from './dto/quest-requests.dto.js';
import { QuestDto, RecruitingQuestDto, SubQuestDto } from './dto/quest.dto.js';
import { HolderNoteService } from './holder-note.service.js';
import { LeaderService } from './leader.service.js';
import { QuestDoneService } from './quest-done.service.js';
import { QuestParty } from './quest-party.js';
import { QuestsService } from './quests.service.js';
import { RecruitingService } from './recruiting.service.js';
import { SubQuestsService } from './sub-quests.service.js';

@Controller('quests')
export class QuestsController {
  constructor(
    private readonly quests: QuestsService,
    private readonly subQuests: SubQuestsService,
    private readonly recruiting: RecruitingService,
    private readonly leader: LeaderService,
    private readonly questParty: QuestParty,
    private readonly holderNote: HolderNoteService,
    private readonly questDone: QuestDoneService,
  ) {}

  // A repeat gives the same Quest, so it takes no Idempotency-Key.
  @Post()
  attend(@CurrentUser() user: SignedInUser, @Body({ schema: attendSchema }) body: AttendDto): Promise<QuestDto> {
    return this.quests.attend(user.id, body.globalEventId, body.title);
  }

  // A route of its own, since only making a Quest needs a key.
  @Post('own')
  @Idempotent({ required: true })
  make(@CurrentUser() user: SignedInUser, @Body({ schema: makeQuestSchema }) body: MakeQuestDto): Promise<QuestDto> {
    return this.quests.make(user.id, body);
  }

  @Get()
  list(@CurrentUser() user: SignedInUser): Promise<QuestDto[]> {
    return this.quests.list(user.id);
  }

  @Get('recruiting')
  listRecruiting(
    @CurrentUser() user: SignedInUser,
    @Query('globalEventId', { schema: z.uuid().optional() }) globalEventId: string | undefined,
    @Query('board', { schema: z.enum(QuestBoard).optional() }) board: QuestBoard | undefined,
  ): Promise<RecruitingQuestDto[]> {
    return this.recruiting.list(user.id, globalEventId, board);
  }

  @Get(':questId')
  read(@CurrentUser() user: SignedInUser, @Param('questId', { schema: z.uuid() }) questId: string): Promise<QuestDto> {
    return this.quests.read(user.id, questId);
  }

  @Delete(':questId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async drop(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
  ): Promise<void> {
    await this.questParty.drop(user.id, questId);
    await this.leader.forgetTimeToLeave(user.id, questId);
  }

  @Patch(':questId')
  update(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Body({ schema: updateQuestSchema }) changes: UpdateQuestDto,
  ): Promise<QuestDto> {
    return this.leader.update(user.id, questId, changes);
  }

  // A repeat is refused, as the Quest is gone, so it takes no Idempotency-Key.
  @Post(':questId/end')
  @HttpCode(HttpStatus.NO_CONTENT)
  end(@CurrentUser() user: SignedInUser, @Param('questId', { schema: z.uuid() }) questId: string): Promise<void> {
    return this.leader.end(user.id, questId);
  }

  // The same words again change nothing, so it takes no Idempotency-Key.
  @Put(':questId/note')
  @HttpCode(HttpStatus.NO_CONTENT)
  writeNote(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Body({ schema: holderNoteSchema }) body: HolderNoteBody,
  ): Promise<void> {
    return this.holderNote.write(user.id, questId, body.holderNote);
  }

  @Put(':questId/leader')
  @HttpCode(HttpStatus.NO_CONTENT)
  handOver(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Body({ schema: userIdSchema }) body: UserIdDto,
  ): Promise<void> {
    return this.leader.handOver(user.id, questId, body.userId);
  }

  @Delete(':questId/holders/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeHolder(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Param('userId', { schema: z.uuid() }) holderId: string,
  ): Promise<void> {
    return this.leader.remove(user.id, questId, holderId);
  }

  // A repeat is refused as a Holder already, so it takes no Idempotency-Key.
  @Post(':questId/join')
  join(@CurrentUser() user: SignedInUser, @Param('questId', { schema: z.uuid() }) questId: string): Promise<QuestDto> {
    return this.recruiting.join(user.id, questId);
  }

  @Post(':questId/sub-quests')
  @Idempotent({ required: true })
  addSubQuest(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Body({ schema: subQuestContentSchema }) content: SubQuestContentDto,
  ): Promise<SubQuestDto> {
    return this.subQuests.add(user.id, questId, content);
  }

  @Put(':questId/sub-quests/:subQuestId')
  editSubQuest(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Param('subQuestId', { schema: z.uuid() }) subQuestId: string,
    @Body({ schema: subQuestContentSchema }) content: SubQuestContentDto,
  ): Promise<SubQuestDto> {
    return this.subQuests.edit(user.id, questId, subQuestId, content);
  }

  @Delete(':questId/sub-quests/:subQuestId')
  @HttpCode(HttpStatus.NO_CONTENT)
  cancelSubQuest(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
    @Param('subQuestId', { schema: z.uuid() }) subQuestId: string,
  ): Promise<void> {
    return this.subQuests.cancel(user.id, questId, subQuestId);
  }

  // The Leader's mark is for every Holder, a member's their own (QuestDoneService). A second mark changes nothing, so it
  // takes no Idempotency-Key.
  @Post(':questId/done')
  @HttpCode(HttpStatus.NO_CONTENT)
  markDone(@CurrentUser() user: SignedInUser, @Param('questId', { schema: z.uuid() }) questId: string): Promise<void> {
    return this.questDone.mark(user.id, questId, true);
  }

  @Delete(':questId/done')
  @HttpCode(HttpStatus.NO_CONTENT)
  unmarkDone(
    @CurrentUser() user: SignedInUser,
    @Param('questId', { schema: z.uuid() }) questId: string,
  ): Promise<void> {
    return this.questDone.mark(user.id, questId, false);
  }
}
