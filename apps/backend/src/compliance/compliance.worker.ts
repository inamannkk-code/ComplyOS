import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import { ConfigService } from '../shared-kernel/config/config.service';
import { ComplianceService } from './compliance.service';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Injectable()
export class ComplianceWorker implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker;
  private readonly logger = new Logger(ComplianceWorker.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly complianceService: ComplianceService,
    private readonly prisma: PrismaService,
  ) {}

  async onModuleInit() {
    const host = this.configService.get('REDIS_HOST') || 'localhost';
    const redisPortRaw = this.configService.get('REDIS_PORT');
    const port =
      typeof redisPortRaw === 'number'
        ? redisPortRaw
        : parseInt(String(redisPortRaw || '6379'), 10);

    this.logger.log(`Initializing BullMQ Compliance Worker on Redis connection ${host}:${port}...`);

    this.worker = new Worker(
      'compliance-tasks',
      async (job: Job) => {
        this.logger.log(`Processing job ${job.id} (${job.name})`);

        switch (job.name) {
          case 'compile-filings':
            await this.complianceService.compileFilingTasks(
              job.data.tenantId,
              job.data.filingPeriodId,
            );
            break;

          case 'sla-check':
            await this.runSlaMonitor();
            break;

          default:
            this.logger.warn(`Unknown job name: ${job.name}`);
        }
      },
      {
        connection: { host, port },
      },
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Job ${job.id} completed successfully`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job ${job?.id} failed: ${err.message}`);
    });
  }

  async runSlaMonitor() {
    this.logger.log('Starting nightly SLA deadline compliance monitor...');

    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    // Query non-filed tasks nearing deadline (due within 3 days)
    const criticalTasks = await this.prisma.complianceTask.findMany({
      where: {
        status: { in: ['PENDING', 'DOCUMENT_AWAITING', 'PROCESSING'] },
        OR: [
          { dueDate: { lte: threeDaysFromNow } },
          { extendedDueDate: { lte: threeDaysFromNow } },
        ],
      },
    });

    this.logger.log(
      `Found ${criticalTasks.length} compliance tasks approaching SLA deadline limits.`,
    );

    for (const task of criticalTasks) {
      this.logger.log(
        `Flipping task ${task.id} (${task.formName}) status to DELAYED due to approaching SLA deadline`,
      );

      await this.prisma.$transaction(async (tx: any) => {
        await tx.complianceTask.update({
          where: { id: task.id },
          data: { status: 'DELAYED' },
        });

        await tx.workflowAuditTrail.create({
          data: {
            tenantId: task.tenantId,
            complianceTaskId: task.id,
            fromStatus: task.status,
            toStatus: 'DELAYED',
            changedByUserId: '26602014-66d8-4c6a-8c2d-577326212356', // System user identifier fallback
          },
        });

        // Trigger notification log
        await tx.notification.create({
          data: {
            tenantId: task.tenantId,
            userId: '26602014-66d8-4c6a-8c2d-577326212356', // Target alert receiver
            title: `SLA Alert: Task ${task.formName} is approaching deadline.`,
            message: `Task is currently in state ${task.status} and due by ${task.dueDate.toISOString().slice(0, 10)}.`,
          },
        });
      });
    }
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
  }
}
