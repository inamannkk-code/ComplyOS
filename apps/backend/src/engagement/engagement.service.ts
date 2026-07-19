import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateEngagementDto, UpdateEngagementDto } from './dto/engagement.dto';

@Injectable()
export class EngagementService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, userId: string, dto: CreateEngagementDto) {
    const start = new Date(dto.startDate);
    const due = new Date(dto.dueDate);
    if (due < start) {
      throw new BadRequestException('Due Date cannot be earlier than Start Date');
    }

    const client = await this.prisma.client.findFirst({
      where: { id: dto.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
    }

    const existing = await this.prisma.engagement.findFirst({
      where: { code: dto.code, tenantId, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`Engagement with code ${dto.code} already exists`);
    }

    return this.prisma.engagement.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        code: dto.code,
        name: dto.name,
        type: dto.type,
        financialYear: dto.financialYear,
        startDate: start,
        dueDate: due,
        status: 'PLANNED',
        priority: dto.priority || 'MEDIUM',
        department: dto.department,
        assignedTeam: dto.assignedTeam,
        partnerId: dto.partnerId,
        managerId: dto.managerId,
        teamLeadId: dto.teamLeadId,
        budgetHours: dto.budgetHours,
        estimatedCost: dto.estimatedCost,
        notes: dto.notes,
        createdBy: userId,
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      status?: string;
      type?: string;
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

    if (params.status) {
      where.status = params.status;
    }

    if (params.type) {
      where.type = params.type;
    }

    if (params.search) {
      where.OR = [
        { code: { contains: params.search, mode: 'insensitive' } },
        { name: { contains: params.search, mode: 'insensitive' } },
        { client: { legalName: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.engagement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { code: 'asc' },
        include: {
          client: {
            select: {
              id: true,
              legalName: true,
              tradeName: true,
            },
          },
        },
      }),
      this.prisma.engagement.count({ where }),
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
    const engagement = await this.prisma.engagement.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        milestones: true,
      },
    });
    if (!engagement) {
      throw new NotFoundException(`Engagement with ID ${id} not found`);
    }
    return engagement;
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdateEngagementDto) {
    await this.findOne(tenantId, id);

    const updateData: any = {
      name: dto.name,
      status: dto.status,
      priority: dto.priority,
      partnerId: dto.partnerId,
      managerId: dto.managerId,
      teamLeadId: dto.teamLeadId,
      budgetHours: dto.budgetHours,
      estimatedCost: dto.estimatedCost,
      notes: dto.notes,
      updatedBy: userId,
    };

    if (dto.status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }

    return this.prisma.engagement.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(tenantId: string, userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.engagement.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
        status: 'CANCELLED',
      },
    });
  }
}
