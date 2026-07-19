import { Module } from '@nestjs/common';
import { EngagementService } from './engagement.service';
import { EngagementController } from './engagement.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [EngagementController],
  providers: [EngagementService, PrismaService],
  exports: [EngagementService],
})
export class EngagementModule {}
