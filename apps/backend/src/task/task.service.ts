import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@Injectable()
export class TaskService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, _userId: string, dto: CreateTaskDto) {
    if (dto.clientId) {
      const client = await this.prisma.client.findFirst({
        where: { id: dto.clientId, tenantId, deletedAt: null },
      });
      if (!client) {
        throw new NotFoundException(`Client account with ID ${dto.clientId} not found`);
      }
    }

    if (dto.engagementId) {
      const engagement = await this.prisma.engagement.findFirst({
        where: { id: dto.engagementId, tenantId, deletedAt: null },
      });
      if (!engagement) {
        throw new NotFoundException(`Engagement with ID ${dto.engagementId} not found`);
      }
    }

    const start = dto.startDate ? new Date(dto.startDate) : null;
    const due = new Date(dto.dueDate);
    if (start && due < start) {
      throw new BadRequestException('Due Date cannot be earlier than Start Date');
    }

    return this.prisma.task.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        engagementId: dto.engagementId,
        jobId: dto.jobId,
        parentTaskId: dto.parentTaskId,
        title: dto.title,
        description: dto.description,
        type: dto.type || 'GENERAL',
        status: 'TODO',
        priority: dto.priority || 'MEDIUM',
        startDate: start,
        dueDate: due,
        estimatedHours: dto.estimatedHours,
        labels: dto.labels || [],
        notes: dto.notes,
        assigneeId: dto.assigneeId,
        reviewerId: dto.reviewerId,
        approverId: dto.approverId,
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      status?: string;
      priority?: string;
      clientId?: string;
      assigneeId?: string;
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

    if (params.priority) {
      where.priority = params.priority;
    }

    if (params.clientId) {
      where.clientId = params.clientId;
    }

    if (params.assigneeId) {
      where.assigneeId = params.assigneeId;
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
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
      this.prisma.task.count({ where }),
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
    const task = await this.prisma.task.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: true,
        engagement: true,
        assignee: true,
        reviewer: true,
        approver: true,
        subTasks: true,
        checklist: true,
      },
    });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async update(tenantId: string, _userId: string, id: string, dto: UpdateTaskDto) {
    await this.findOne(tenantId, id);

    const updateData: any = {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      estimatedHours: dto.estimatedHours,
      actualHours: dto.actualHours,
      progress: dto.progress,
      notes: dto.notes,
      assigneeId: dto.assigneeId,
      reviewerId: dto.reviewerId,
      approverId: dto.approverId,
    };

    if (dto.dueDate) {
      updateData.dueDate = new Date(dto.dueDate);
    }

    if (dto.status === 'COMPLETED') {
      updateData.completedAt = new Date();
      updateData.progress = 100;
    }

    return this.prisma.task.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(tenantId: string, _userId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.task.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'COMPLETED',
      },
    });
  }
}
