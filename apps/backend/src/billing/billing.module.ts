import { Module } from '@nestjs/common';
import { BillingServiceService } from './service.service';
import { BillingServiceController } from './service.controller';
import { FinanceService } from './finance.service';
import { FinanceController } from './finance.controller';
import { IntegrationService } from './integration.service';
import { IntegrationController } from './integration.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [BillingServiceController, FinanceController, IntegrationController],
  providers: [BillingServiceService, FinanceService, IntegrationService, PrismaService],
  exports: [BillingServiceService, FinanceService, IntegrationService],
})
export class BillingModule {}
