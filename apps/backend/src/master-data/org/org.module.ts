import { Module } from '@nestjs/common';
import { OrgService } from './org.service';
import { OrgController } from './org.controller';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { PrismaService } from '../../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [OrgController, DepartmentController],
  providers: [OrgService, DepartmentService, PrismaService],
  exports: [OrgService, DepartmentService],
})
export class OrgModule {}
