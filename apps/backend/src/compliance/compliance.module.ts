import { Module } from '@nestjs/common';
import { ComplianceService } from './compliance.service';
import { ComplianceController } from './compliance.controller';
import { ComplianceWorker } from './compliance.worker';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { ConfigService } from '../shared-kernel/config/config.service';

@Module({
  controllers: [ComplianceController],
  providers: [ComplianceService, ComplianceWorker, PrismaService, ConfigService],
  exports: [ComplianceService],
})
export class ComplianceModule {}
