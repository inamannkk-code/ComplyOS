import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateComplianceEventDto, UpdateComplianceEventDto } from './dto/compliance.dto';

@Injectable()
export class ComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: CreateComplianceEventDto) {
    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    if (dto.engagementId) {
      const engagement = await this.prisma.engagement.findFirst({
        where: { id: dto.engagementId, tenantId, deletedAt: null },
      });
      if (!engagement) {
        throw new NotFoundException(`Engagement with ID ${dto.engagementId} not found`);
      }
    }

    const due = new Date(dto.dueDate);
    const existing = await this.prisma.complianceEvent.findFirst({
      where: {
        tenantId,
        clientId: dto.clientId,
        category: dto.category,
        financialYear: dto.financialYear,
        name: dto.name,
        dueDate: due,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        `A compliance schedule for GSTR/Tax category ${dto.category} on ${dto.dueDate} already exists for this client`,
      );
    }

    return this.prisma.complianceEvent.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        engagementId: dto.engagementId,
        name: dto.name,
        category: dto.category,
        financialYear: dto.financialYear,
        applicableLaw: dto.applicableLaw,
        dueDate: due,
        status: 'PENDING',
        priority: dto.priority || 'MEDIUM',
        description: dto.description,
        notes: dto.notes,
        assignedTeam: dto.assignedTeam,
        assigneeId: dto.assigneeId,
        reviewerId: dto.reviewerId,
        approverId: dto.approverId,
        createdBy: userId,
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      category?: string;
      status?: string;
      clientId?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      tenantId,
      deletedAt: null,
    };

    if (params.category) {
      where.category = params.category;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.clientId) {
      where.clientId = params.clientId;
    }

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { applicableLaw: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.complianceEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { dueDate: 'asc' },
        include: {
          client: {
            select: { id: true, legalName: true },
          },
          assignee: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      }),
      this.prisma.complianceEvent.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        totalItems: total,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async findOne(tenantId: string, id: string) {
    const event = await this.prisma.complianceEvent.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        engagement: true,
        assignee: true,
        reviewer: true,
        approver: true,
        reminderRules: true,
        escalationRules: true,
      },
    });

    if (!event) {
      throw new NotFoundException(`Compliance Event with ID ${id} not found`);
    }

    return event;
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdateComplianceEventDto) {
    await this.findOne(tenantId, id);

    const updateData: any = {
      name: dto.name,
      status: dto.status,
      priority: dto.priority,
      notes: dto.notes,
      assigneeId: dto.assigneeId,
      reviewerId: dto.reviewerId,
      approverId: dto.approverId,
      updatedBy: userId,
    };

    if (dto.filingDate) {
      updateData.filingDate = new Date(dto.filingDate);
    }

    if (dto.status === 'COMPLETED') {
      updateData.filingDate = dto.filingDate ? new Date(dto.filingDate) : new Date();
    }

    return this.prisma.complianceEvent.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(tenantId: string, userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.complianceEvent.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
        status: 'COMPLETED',
      },
    });
  }
}
