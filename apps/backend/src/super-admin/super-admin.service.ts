import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';

@Injectable()
export class SuperAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getTelemetry() {
    const [totalTenants, totalFiled, activeTenants] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.complianceTask.count({ where: { status: 'FILED' } }),
      this.prisma.tenant.count({ where: { status: 'ACTIVE' } }),
    ]);

    // System hardware usage readings
    const memory = process.memoryUsage();
    const cpu = process.cpuUsage();

    return {
      metrics: {
        totalTenants,
        activeTenants,
        activeMrrEstimate: activeTenants * 15000, // ₹15,000 per tenant per month
        totalCompliancesFiled: totalFiled,
      },
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        heapUsedMb: Math.round((memory.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((memory.heapTotal / 1024 / 1024) * 100) / 100,
        cpuUsageUserMs: Math.round(cpu.user / 1000),
        cpuUsageSystemMs: Math.round(cpu.system / 1000),
      },
    };
  }

  async getTenantsList() {
    return this.prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleTenantStatus(tenantId: string, status: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant account not found');
    }

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { status },
    });
  }

  async getPlatformAuditLogs() {
    return this.prisma.systemAuditLog.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }
}
