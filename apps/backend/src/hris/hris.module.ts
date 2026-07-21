import { Module } from '@nestjs/common';
import { HrisService } from './hris.service';
import { HrisController } from './hris.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [HrisController],
  providers: [HrisService, PrismaService],
  exports: [HrisService],
})
export class HrisModule {}
