import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { LinkContactClientDto, UpdateLinkDto } from './dto/association.dto';

@Injectable()
export class AssociationService {
  constructor(private readonly prisma: PrismaService) {}

  async linkContact(tenantId: string, contactId: string, dto: LinkContactClientDto) {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, tenantId, deletedAt: null },
    });
    if (!contact) {
      throw new NotFoundException(`Contact with ID ${contactId} not found`);
    }

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    return this.prisma.clientContactAssociation.upsert({
      where: {
        clientId_contactId: {
          clientId: dto.clientId,
          contactId,
        },
      },
      update: {
        isPrimary: dto.isPrimary,
        isBilling: dto.isBilling,
        isCompliance: dto.isCompliance,
        isAuthorizedSignatory: dto.isAuthorizedSignatory,
        isEscalation: dto.isEscalation,
      },
      create: {
        clientId: dto.clientId,
        contactId,
        isPrimary: dto.isPrimary ?? false,
        isBilling: dto.isBilling ?? false,
        isCompliance: dto.isCompliance ?? false,
        isAuthorizedSignatory: dto.isAuthorizedSignatory ?? false,
        isEscalation: dto.isEscalation ?? false,
      },
    });
  }

  async getLinkedClients(tenantId: string, contactId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, tenantId, deletedAt: null },
    });
    if (!contact) {
      throw new NotFoundException(`Contact with ID ${contactId} not found`);
    }

    return this.prisma.clientContactAssociation.findMany({
      where: { contactId },
      include: {
        client: {
          select: {
            id: true,
            legalName: true,
            tradeName: true,
            businessType: true,
          },
        },
      },
    });
  }

  async updateLink(tenantId: string, contactId: string, associationId: string, dto: UpdateLinkDto) {
    const assoc = await this.prisma.clientContactAssociation.findFirst({
      where: {
        id: associationId,
        contactId,
        contact: { tenantId, deletedAt: null },
      },
    });
    if (!assoc) {
      throw new NotFoundException(`Association record not found`);
    }

    return this.prisma.clientContactAssociation.update({
      where: { id: associationId },
      data: {
        isPrimary: dto.isPrimary,
        isBilling: dto.isBilling,
        isCompliance: dto.isCompliance,
        isAuthorizedSignatory: dto.isAuthorizedSignatory,
        isEscalation: dto.isEscalation,
      },
    });
  }

  async unlinkContact(tenantId: string, contactId: string, associationId: string) {
    const assoc = await this.prisma.clientContactAssociation.findFirst({
      where: {
        id: associationId,
        contactId,
        contact: { tenantId, deletedAt: null },
      },
    });
    if (!assoc) {
      throw new NotFoundException(`Association record not found`);
    }

    return this.prisma.clientContactAssociation.delete({
      where: { id: associationId },
    });
  }
}
