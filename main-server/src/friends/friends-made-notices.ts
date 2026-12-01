/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { levelSeen } from '../location-sharing/friend-level.js';
import { NotificationsService } from '../notifications/notifications.service.js';

const NAMED = { select: { id: true, name: true, masterSwitchOn: true } } as const;

// "○○님과 친구가 됐어요" in both new Friends' 알림, which opens the friend sheet.
@Injectable()
export class FriendsMadeNotices {
  private readonly logger = new Logger(FriendsMadeNotices.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  // Keeps it for both, with what the two see of each other now, and rings the phone of the one who did not accept,
  // who was not there. The friendship stands whether or not this is kept.
  async tell(accepterId: string, otherId: string): Promise<void> {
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
      const told = (userId: string, rings: boolean): Promise<void> => {
        const friend = row.userAId === userId ? row.userB : row.userA;
        return this.notifications.schedule(
          userId,
          { kind: 'friends-made', friendId: friend.id, friendName: friend.name, seen, rings },
          at,
        );
      };
      await Promise.all([told(accepterId, false), told(otherId, true)]);
    } catch (error) {
      this.logger.warn(`A new friendship was not told: ${error instanceof Error ? error.name : typeof error}`);
    }
  }
}
