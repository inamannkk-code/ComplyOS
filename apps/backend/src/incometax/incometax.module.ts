import { Module } from '@nestjs/common';
import { TaxpayerProfileService } from './profile.service';
import { TaxpayerProfileController } from './profile.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [TaxpayerProfileController],
  providers: [TaxpayerProfileService, PrismaService],
  exports: [TaxpayerProfileService],
})
export class IncomeTaxModule {}
