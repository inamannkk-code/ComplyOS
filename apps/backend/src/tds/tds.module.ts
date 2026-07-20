import { Module } from '@nestjs/common';
import { TdsDeductorService } from './deductor.service';
import { TdsDeductorController } from './deductor.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [TdsDeductorController],
  providers: [TdsDeductorService, PrismaService],
  exports: [TdsDeductorService],
})
export class TdsModule {}
