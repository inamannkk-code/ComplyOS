import { Module } from '@nestjs/common';
import { BillingServiceService } from './service.service';
import { BillingServiceController } from './service.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [BillingServiceController],
  providers: [BillingServiceService, PrismaService],
  exports: [BillingServiceService],
})
export class BillingModule {}
