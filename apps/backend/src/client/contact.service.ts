import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateContactDto, UpdateContactDto } from './dto/contact.dto';

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, clientId: string, dto: CreateContactDto) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${clientId} not found`);
    }

    return this.prisma.clientContact.create({
      data: {
        clientId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        isPrimary: dto.isPrimary ?? false,
      },
    });
  }

  async findAll(tenantId: string, clientId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${clientId} not found`);
    }

    return this.prisma.clientContact.findMany({
      where: { clientId, deletedAt: null },
      orderBy: { firstName: 'asc' },
    });
  }

  async update(tenantId: string, clientId: string, id: string, dto: UpdateContactDto) {
    const contact = await this.prisma.clientContact.findFirst({
      where: { id, clientId, deletedAt: null, client: { tenantId, deletedAt: null } },
    });
    if (!contact) {
      throw new NotFoundException(`Contact with ID ${id} not found under this client`);
    }

    return this.prisma.clientContact.update({
      where: { id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        isPrimary: dto.isPrimary,
      },
    });
  }

  async remove(tenantId: string, clientId: string, id: string) {
    const contact = await this.prisma.clientContact.findFirst({
      where: { id, clientId, deletedAt: null, client: { tenantId, deletedAt: null } },
    });
    if (!contact) {
      throw new NotFoundException(`Contact with ID ${id} not found under this client`);
    }

    return this.prisma.clientContact.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
