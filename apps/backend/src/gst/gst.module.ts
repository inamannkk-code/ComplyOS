import { Module } from '@nestjs/common';
import { GstRegistrationService } from './registration.service';
import { GstRegistrationController } from './registration.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [GstRegistrationController],
  providers: [GstRegistrationService, PrismaService],
  exports: [GstRegistrationService],
})
export class GstModule {}
