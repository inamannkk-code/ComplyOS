import { Module } from '@nestjs/common';
import { ClientService } from './client.service';
import { ClientController } from './client.controller';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';
import { AssignmentService } from './assignment.service';
import { AssignmentController } from './assignment.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [ClientController, ContactController, AssignmentController],
  providers: [ClientService, ContactService, AssignmentService, PrismaService],
  exports: [ClientService, ContactService, AssignmentService],
})
export class ClientModule {}
