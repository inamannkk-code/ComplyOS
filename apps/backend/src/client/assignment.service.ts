import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Injectable()
export class AssignmentService {
  constructor(private readonly prisma: PrismaService) {}

  async assignUser(tenantId: string, clientId: string, userId: string, roleInClient: string) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${clientId} not found`);
    }

    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.prisma.clientAssignment.upsert({
      where: {
        clientId_userId_roleInClient: {
          clientId,
          userId,
          roleInClient,
        },
      },
      update: {},
      create: {
        tenantId,
        clientId,
        userId,
        roleInClient,
      },
    });
  }

  async getAssignments(tenantId: string, clientId: string) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${clientId} not found`);
    }

    return this.prisma.clientAssignment.findMany({
      where: { clientId, tenantId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async removeAssignment(tenantId: string, clientId: string, userId: string, roleInClient: string) {
    const record = await this.prisma.clientAssignment.findFirst({
      where: { clientId, userId, roleInClient, tenantId },
    });
    if (!record) {
      throw new NotFoundException(`Assignment not found`);
    }

    return this.prisma.clientAssignment.delete({
      where: { id: record.id },
    });
  }
}
