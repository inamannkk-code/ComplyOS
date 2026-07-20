import { Module } from '@nestjs/common';
import { RocCompanyService } from './company.service';
import { RocCompanyController } from './company.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [RocCompanyController],
  providers: [RocCompanyService, PrismaService],
  exports: [RocCompanyService],
})
export class RocModule {}
