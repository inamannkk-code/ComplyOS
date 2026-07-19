import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { createHash } from 'crypto';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    tenantId?: string;
    userId?: string;
    action: string;
    entityType: string;
    entityId: string;
    previousState?: any;
    newState?: any;
    ipAddress: string;
    userAgent?: string;
  }): Promise<void> {
    // 1. Fetch latest log to obtain the previous hash
    const lastLog = await this.prisma.activityLog.findFirst({
      orderBy: { createdAt: 'desc' },
    });
    const previousHash = lastLog ? lastLog.logHash : 'complyos-genesis-hash';

    // 2. Build hash input string
    const hashInput = `${previousHash}|${params.userId || 'system'}|${params.action}|${params.entityType}|${params.entityId}|${new Date().toISOString()}`;
    const logHash = createHash('sha256').update(hashInput).digest('hex');

    // 3. Save to database
    await this.prisma.activityLog.create({
      data: {
        tenantId: params.tenantId,
        userId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        previousState: params.previousState,
        newState: params.newState,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        logHash,
      },
    });
  }
}
