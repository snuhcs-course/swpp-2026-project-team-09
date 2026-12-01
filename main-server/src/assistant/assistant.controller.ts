/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CurrentUser, type SignedInUser } from '../common/current-user.decorator.js';
import { friendNotFound } from '../friends/friends.service.js';
import { CLOCK, type Clock } from '../quests/clock.js';
import { AssistantService } from './assistant.service.js';
import { type AnswerReply, type Lookup, type Recalculation, recalculationSchema } from './dto/answer.dto.js';
import { type Tap, tapSchema } from './dto/tap.dto.js';
import {
  type AssistantMessages,
  assistantMessagesSchema,
  type AssistantReplyDto,
} from './dto/assistant-messages.dto.js';
import { outOfReach } from './free-time/tool-parts.js';
import { FriendLookupService } from './lookup/friend.service.js';
import { PlaceCardService } from './lookup/place.service.js';
import { studyCapabilityOf, studyOutOfReach } from './lookup/study-group.js';
import { PlanAnswersService } from './plan-answers.service.js';
import { requestKey } from './presented.js';

@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly assistant: AssistantService,
    private readonly answers: PlanAnswersService,
    private readonly placeCards: PlaceCardService,
    private readonly friendLookups: FriendLookupService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  // The chat Assistant's reply to the conversation. It changes nothing, so a repeat only asks the model again.
  @Post('messages')
  @HttpCode(HttpStatus.OK)
  reply(
    @CurrentUser() user: SignedInUser,
    @Body({ schema: assistantMessagesSchema }) { messages, clientCapabilities, context }: AssistantMessages,
  ): Promise<AssistantReplyDto> {
    const { conditions } = context;
    const withPeople =
      conditions?.kind === 'meal' || conditions?.kind === 'new-quest' || conditions?.kind === 'meet'
        ? conditions
        : null;
    if (withPeople !== null && withPeople.people[0]?.userId !== user.id) {
      throw new BadRequestException('The first person of a plan is the asker');
    }
    return this.assistant.reply(user.id, messages, clientCapabilities, context);
  }

  // A plan recalculated from its changed input, without the model and without counting the User's messages.
  @Post('answers')
  @HttpCode(HttpStatus.OK)
  async recalculate(
    @CurrentUser() user: SignedInUser,
    @Body({ schema: recalculationSchema })
    { input, location, locationMissing, clientCapabilities, skipped = [] }: Recalculation,
  ): Promise<AnswerReply> {
    const now = this.clock.now();
    // Recruiting Quests are each on the day of their own step.
    const reach =
      input.kind === 'study' ? studyOutOfReach(input, now) : input.kind !== 'quests' && outOfReach(input.date, now);
    if (reach) {
      throw new BadRequestException('A plan is for a day from today to a week ahead');
    }
    // A study answer alone and one together are drawn by apps that say so (P10).
    if (input.kind === 'study' && !clientCapabilities.includes(studyCapabilityOf(input))) {
      throw new UnprocessableEntityException(`Only an app that says ${studyCapabilityOf(input)} draws this answer`);
    }
    const setsAside = clientCapabilities.includes('plan-set');
    const answer = await this.answers.plan(user.id, input, { now, location, locationMissing, setsAside, skipped });
    // An app that says `answers` is told which request the answer now answers (P05 ticket 73): a changed condition may
    // make it another (a Friend added makes a study place one together, the bar's other meal makes lunch dinner), and
    // the app keeps the answer under this key from then on.
    return clientCapabilities.includes('answers') ? { ...answer, key: requestKey(answer.input) } : answer;
  }

  // The card of a pressed building or Friend's face, without the model and without counting the User's messages.
  @Post('taps')
  @HttpCode(HttpStatus.OK)
  async tap(
    @CurrentUser() user: SignedInUser,
    @Body({ schema: tapSchema }) { tapped, location, locationMissing }: Tap,
  ): Promise<Lookup> {
    const at = { now: this.clock.now(), location, locationMissing };
    if (tapped.kind === 'place') {
      const card = await this.placeCards.find(user.id, tapped.placeId, at);
      if (card === null) {
        throw new BadRequestException('No Place has this id');
      }
      return card;
    }
    const card = await this.friendLookups.tap(user.id, tapped.userId, at);
    if (card === null) {
      throw friendNotFound();
    }
    return card;
  }
}
