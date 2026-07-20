import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import {
  CreateWorkflowDto,
  UpdateWorkflowDto,
  CreateInstanceDto,
  UpdateTaskStatusDto,
} from './dto/workflow.dto';
import { validateWorkflowGraph } from './validators/graph.validator';

@Injectable()
export class WorkflowService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateWorkflowDto) {
    const validation = validateWorkflowGraph(dto.definition);
    if (!validation.isValid) {
      throw new BadRequestException(`Workflow graph validation failed: ${validation.error}`);
    }

    const existing = await this.prisma.workflowDefinition.findFirst({
      where: {
        tenantId,
        name: dto.name,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(`Workflow definition named '${dto.name}' already exists`);
    }

    return this.prisma.workflowDefinition.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description,
        triggerType: dto.triggerType,
        definition: dto.definition,
        status: 'DRAFT',
      },
    });
  }

  async findAll(
    tenantId: string,
    params: {
      search?: string;
      status?: string;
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

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.workflowDefinition.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.workflowDefinition.count({ where }),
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
    const flow = await this.prisma.workflowDefinition.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!flow) {
      throw new NotFoundException(`Workflow definition with ID ${id} not found`);
    }

    return flow;
  }

  async update(tenantId: string, id: string, dto: UpdateWorkflowDto) {
    await this.findOne(tenantId, id);

    if (dto.definition) {
      const validation = validateWorkflowGraph(dto.definition);
      if (!validation.isValid) {
        throw new BadRequestException(`Workflow graph validation failed: ${validation.error}`);
      }
    }

    return this.prisma.workflowDefinition.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        definition: dto.definition,
        status: dto.status,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    return this.prisma.workflowDefinition.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'ARCHIVED',
      },
    });
  }

  async startInstance(tenantId: string, dto: CreateInstanceDto) {
    const definition = await this.prisma.workflowDefinition.findFirst({
      where: { id: dto.definitionId, tenantId, deletedAt: null },
    });
    if (!definition) {
      throw new NotFoundException(`Workflow definition with ID ${dto.definitionId} not found`);
    }

    const nodes = (definition.definition as any)?.nodes || [];
    const startNode = nodes.find((n: any) => n.type === 'Start');
    const startNodeId = startNode ? startNode.id : null;

    return this.prisma.workflowInstance.create({
      data: {
        tenantId,
        definitionId: dto.definitionId,
        status: 'RUNNING',
        context: dto.context || {},
        currentNode: startNodeId,
      },
    });
  }

  async listInstances(tenantId: string, definitionId?: string) {
    const where: any = { tenantId };
    if (definitionId) {
      where.definitionId = definitionId;
    }

    return this.prisma.workflowInstance.findMany({
      where,
      orderBy: { startedAt: 'desc' },
      include: {
        definition: {
          select: { name: true },
        },
      },
    });
  }

  async updateTaskStatus(tenantId: string, taskId: string, dto: UpdateTaskStatusDto) {
    const task = await this.prisma.workflowTask.findFirst({
      where: { id: taskId, tenantId },
    });
    if (!task) {
      throw new NotFoundException(`Workflow task with ID ${taskId} not found`);
    }

    return this.prisma.workflowTask.update({
      where: { id: taskId },
      data: {
        status: dto.status,
        assigneeId: dto.assigneeId,
        completedAt: new Date(),
      },
    });
  }
}
