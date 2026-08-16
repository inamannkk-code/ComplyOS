import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import { NoticeIngestDto } from './dto/notice-ingest.dto';

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['DOCUMENT_AWAITING', 'PROCESSING', 'DELAYED'],
  DOCUMENT_AWAITING: ['PROCESSING', 'DELAYED'],
  PROCESSING: ['REVIEW_READY', 'DELAYED'],
  REVIEW_READY: ['SIGN_READY'],
  SIGN_READY: ['FILED'],
  DELAYED: ['DOCUMENT_AWAITING', 'PROCESSING'],
};

@Injectable()
export class ComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  async transitionTaskStatus(
    tenantId: string,
    taskId: string,
    currentUserId: string,
    targetStatus: string,
  ) {
    const task = await this.prisma.complianceTask.findFirst({
      where: { id: taskId, tenantId },
    });

    if (!task) {
      throw new NotFoundException('Compliance task not found');
    }

    const currentStatus = task.status;

    // Strict validation check of status transition rules
    const allowed = VALID_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(targetStatus) && currentStatus !== targetStatus) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${targetStatus}`,
      );
    }

    // Execute state transition update and audit logging safely in a transaction
    return this.prisma.$transaction(async (tx: any) => {
      const updatedTask = await tx.complianceTask.update({
        where: { id: taskId },
        data: {
          status: targetStatus,
          filedAt: targetStatus === 'FILED' ? new Date() : null,
        },
      });

      await tx.workflowAuditTrail.create({
        data: {
          tenantId,
          complianceTaskId: taskId,
          fromStatus: currentStatus,
          toStatus: targetStatus,
          changedByUserId: currentUserId,
        },
      });

      return updatedTask;
    });
  }

  async attachDocumentAndTransition(tenantId: string, taskId: string, userId: string) {
    const task = await this.prisma.complianceTask.findFirst({
      where: { id: taskId, tenantId },
    });

    if (!task) {
      throw new NotFoundException('Compliance task not found');
    }

    if (task.status !== 'DOCUMENT_AWAITING') {
      throw new BadRequestException(
        `Auto-transition only triggers when status is DOCUMENT_AWAITING. Current status is ${task.status}`,
      );
    }

    return this.transitionTaskStatus(tenantId, taskId, userId, 'PROCESSING');
  }

  async compileFilingTasks(tenantId: string, filingPeriodId: string) {
    const period = await this.prisma.filingPeriod.findFirst({
      where: { id: filingPeriodId, tenantId },
    });

    if (!period) {
      throw new NotFoundException('Filing period not found');
    }

    // Get all active compliance mapping configurations for this tenant
    const activeMaps = await this.prisma.clientComplianceMap.findMany({
      where: { tenantId, isActive: true },
      include: {
        complianceRule: true,
        statutoryMaster: true,
      },
    });

    const instantiatedTasks = [];

    for (const mapping of activeMaps) {
      const rule = mapping.complianceRule;
      const master = mapping.statutoryMaster;

      // Calculate dynamic due date: e.g., Offset dueDayOfMonth in the following month
      const dueDate = new Date(period.endDate);
      dueDate.setMonth(dueDate.getMonth() + 1);
      dueDate.setDate(rule.dueDayOffset);

      // Perform idempotent upsert based on matching client, master, and target period
      const existingTask = await this.prisma.complianceTask.findFirst({
        where: {
          tenantId,
          clientId: mapping.clientId,
          statutoryMasterId: mapping.statutoryMasterId,
          filingPeriodId,
        },
      });

      if (!existingTask) {
        const newTask = await this.prisma.complianceTask.create({
          data: {
            tenantId,
            clientId: mapping.clientId,
            statutoryMasterId: mapping.statutoryMasterId,
            filingPeriodId,
            formName: master.formName,
            dueDate,
            status: 'PENDING',
          },
        });
        instantiatedTasks.push(newTask);
      }
    }

    return {
      message: `Filing cycle tasks compilation completed successfully.`,
      instantiatedCount: instantiatedTasks.length,
    };
  }

  async bulkExtendDueDate(
    tenantId: string,
    statutoryMasterId: string,
    filingPeriodId: string,
    extendedDueDate: Date,
  ) {
    // Perform bulk transactional update across matching tasks
    const updateResult = await this.prisma.complianceTask.updateMany({
      where: {
        tenantId,
        statutoryMasterId,
        filingPeriodId,
        status: { not: 'FILED' },
      },
      data: {
        extendedDueDate,
      },
    });

    return {
      message: `Successfully extended filing deadlines.`,
      count: updateResult.count,
    };
  }

  async getCalendar(
    tenantId: string,
    filters: {
      month?: string; // YYYY-MM
      branchId?: string;
      assigneeId?: string;
      status?: string;
    },
  ) {
    const whereClause: any = { tenantId };

    if (filters.status) {
      whereClause.status = filters.status;
    }

    if (filters.month) {
      // Parse calendar month bounds
      const startOfMonth = new Date(`${filters.month}-01T00:00:00Z`);
      const endOfMonth = new Date(startOfMonth);
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);

      whereClause.dueDate = {
        gte: startOfMonth,
        lt: endOfMonth,
      };
    }

    if (filters.branchId) {
      whereClause.client = {
        assignments: {
          some: {
            employee: {
              branchId: filters.branchId,
            },
          },
        },
      };
    }

    if (filters.assigneeId) {
      whereClause.client = {
        assignments: {
          some: {
            employee: {
              userId: filters.assigneeId,
            },
          },
        },
      };
    }

    return this.prisma.complianceTask.findMany({
      where: whereClause,
      include: {
        client: true,
        statutoryMaster: true,
        filingPeriod: true,
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async ingestNotice(tenantId: string, dto: NoticeIngestDto) {
    // Log statutory notice with unique checks
    const exists = await this.prisma.statutoryNotice.findFirst({
      where: { tenantId, noticeNumber: dto.noticeNumber },
    });

    if (exists) {
      throw new BadRequestException('A statutory notice with this identifier already exists.');
    }

    return this.prisma.statutoryNotice.create({
      data: {
        tenantId,
        clientId: dto.clientId,
        noticeNumber: dto.noticeNumber,
        issuedDate: new Date(dto.issuedDate),
        responseDueDate: new Date(dto.responseDueDate),
        severity: dto.severity,
        status: 'PENDING',
        description: dto.description,
      },
    });
  }

  async bulkStatusUpdate(tenantId: string, taskIds: string[], status: string) {
    const updatedTasks = [];

    // Process updates in transaction
    await this.prisma.$transaction(async (tx: any) => {
      for (const id of taskIds) {
        const task = await tx.complianceTask.findFirst({
          where: { id, tenantId },
        });

        if (task) {
          const currentStatus = task.status;
          await tx.complianceTask.update({
            where: { id },
            data: { status },
          });

          await tx.workflowAuditTrail.create({
            data: {
              tenantId,
              complianceTaskId: id,
              fromStatus: currentStatus,
              toStatus: status,
              changedByUserId: '26602014-66d8-4c6a-8c2d-577326212356', // System user identifier fallback
            },
          });

          updatedTasks.push(id);
        }
      }
    });

    return {
      message: `Bulk status migration updated successfully.`,
      count: updatedTasks.length,
    };
  }

  async createComplianceTask(
    tenantId: string,
    data: {
      clientId: string;
      formName?: string;
      statutoryMasterId?: string;
      dueDate: Date;
      status?: string;
    },
  ) {
    const client = await this.prisma.client.findFirst({
      where: { id: data.clientId, tenantId, deletedAt: null },
    });
    if (!client) {
      throw new NotFoundException(`Client account with ID ${data.clientId} not found`);
    }

    let filingPeriod = await this.prisma.filingPeriod.findFirst({
      where: { tenantId },
    });

    if (!filingPeriod) {
      filingPeriod = await this.prisma.filingPeriod.create({
        data: {
          tenantId,
          name: 'FY 2026-27 Q1',
          startDate: new Date('2026-04-01'),
          endDate: new Date('2026-06-30'),
        },
      });
    }

    let statutoryMaster = null;
    if (data.statutoryMasterId) {
      statutoryMaster = await this.prisma.statutoryMaster.findFirst({
        where: { id: data.statutoryMasterId },
      });
    }

    if (!statutoryMaster) {
      statutoryMaster = await this.prisma.statutoryMaster.findFirst();
      if (!statutoryMaster) {
        statutoryMaster = await this.prisma.statutoryMaster.create({
          data: {
            code: 'GSTR3B_DEFAULT',
            name: 'GST Return 3B',
            actName: 'GST Act',
            formName: 'GSTR-3B',
          },
        });
      }
    }

    const taskFormName = data.formName || statutoryMaster.formName || 'GSTR-3B';

    return this.prisma.complianceTask.create({
      data: {
        tenantId,
        clientId: data.clientId,
        statutoryMasterId: statutoryMaster.id,
        filingPeriodId: filingPeriod.id,
        formName: taskFormName,
        dueDate: data.dueDate,
        status: data.status || 'PENDING',
      },
      include: {
        client: true,
        statutoryMaster: true,
      },
    });
  }
}
