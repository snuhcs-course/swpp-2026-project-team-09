/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { FriendLevel } from '../generated/prisma/client.js';
import { levelSeen } from '../location-sharing/friend-level.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { holdOneQuest } from '../usage/party-counts.js';
import { type FriendshipHow } from '../usage/usage-events.js';
import { friendsMade, UsageService } from '../usage/usage.service.js';

const NAMED = { select: { id: true, name: true, masterSwitchOn: true } } as const;

// What follows two Users becoming Friends: the usage event, and "○○님과 친구가 됐어요" in both new Friends' 알림,
// which opens the friend sheet.
@Injectable()
export class FriendsMadeNotices {
  private readonly logger = new Logger(FriendsMadeNotices.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly usage: UsageService,
  ) {}

  // A Friend's level changed by the User: Location Sharing for that Friend is on above `timetable`. A change to the
  // same level sends nothing (P08 ticket 18).
  levelChanged(userId: string, before: FriendLevel, level: FriendLevel): void {
    if (before === level) {
      return;
    }
    this.usage.sent(userId, 'location_sharing_changed', { what: 'friend', on: level !== FriendLevel.timetable, level });
  }

  async made(accepterId: string, otherId: string, how: FriendshipHow): Promise<void> {
    // Whether the two hold one Quest, read after the commit (P08 ticket 18).
    friendsMade(this.usage, { userAId: accepterId, userBId: otherId }, how, () =>
      holdOneQuest(this.prisma, accepterId, otherId),
    );
    await this.tell(accepterId, otherId);
  }

  // Keeps it for both, with what the two see of each other now. The one who accepted saw the friend sheet then: theirs
  // is kept read. The other, who was not there, finds it unread and their phone rings. The friendship stands whether or not this is kept.
  private async tell(accepterId: string, otherId: string): Promise<void> {
    try {
      const [userAId, userBId] = accepterId < otherId ? [accepterId, otherId] : [otherId, accepterId];
      const row = await this.prisma.friendship.findUnique({
        where: { userAId_userBId: { userAId, userBId } },
        include: { userA: NAMED, userB: NAMED },
      });
      if (row === null || row.acceptedAt === null) {
        return;
      }
      const seen = levelSeen({
        bothMasterSwitchesOn: row.userA.masterSwitchOn && row.userB.masterSwitchOn,
        commonParty: false,
        friendship: [row.userALevel, row.userBLevel],
      });
      const at = new Date();
      const told = (userId: string, there: boolean): Promise<void> => {
        const friend = row.userAId === userId ? row.userB : row.userA;
        return this.notifications.schedule(
          userId,
          { kind: 'friends-made', friendId: friend.id, friendName: friend.name, seen, rings: !there },
          at,
          { read: there },
        );
      };
      await Promise.all([told(accepterId, true), told(otherId, false)]);
    } catch (error) {
      this.logger.warn(`A new friendship was not told: ${error instanceof Error ? error.name : typeof error}`);
    }
  }
}
