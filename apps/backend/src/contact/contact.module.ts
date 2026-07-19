import { Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';
import { AssociationService } from './association.service';
import { AssociationController } from './association.controller';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Module({
  controllers: [ContactController, AssociationController],
  providers: [ContactService, AssociationService, PrismaService],
  exports: [ContactService, AssociationService],
})
export class ContactModule {}
