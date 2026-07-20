import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../shared-kernel/prisma/prisma.service';
import {
  CreateReportDto,
  UpdateReportDto,
  CreateDashboardDto,
  CreateWidgetDto,
} from './dto/report.dto';
import { validateWidgetConfig } from './validators/widget.validator';

@Injectable()
export class ReportService {
  constructor(private readonly prisma: PrismaService) {}

  async createReport(tenantId: string, dto: CreateReportDto) {
    const existing = await this.prisma.biReport.findFirst({
      where: {
        tenantId,
        name: dto.name,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new ConflictException(`Report named '${dto.name}' already exists`);
    }

    return this.prisma.biReport.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description,
        queryConfig: dto.queryConfig,
      },
    });
  }

  async listReports(tenantId: string) {
    return this.prisma.biReport.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findReport(tenantId: string, id: string) {
    const report = await this.prisma.biReport.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!report) {
      throw new NotFoundException(`BI Report with ID ${id} not found`);
    }

    return report;
  }

  async updateReport(tenantId: string, id: string, dto: UpdateReportDto) {
    await this.findReport(tenantId, id);

    return this.prisma.biReport.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        queryConfig: dto.queryConfig,
      },
    });
  }

  async removeReport(tenantId: string, id: string) {
    await this.findReport(tenantId, id);

    return this.prisma.biReport.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async createDashboard(tenantId: string, dto: CreateDashboardDto) {
    const existing = await this.prisma.biDashboard.findFirst({
      where: {
        tenantId,
        name: dto.name,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(`Dashboard named '${dto.name}' already exists`);
    }

    return this.prisma.biDashboard.create({
      data: {
        tenantId,
        name: dto.name,
        description: dto.description,
        layout: dto.layout,
        isGlobal: dto.isGlobal || false,
      },
    });
  }

  async listDashboards(tenantId: string) {
    return this.prisma.biDashboard.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findDashboard(tenantId: string, id: string) {
    const dashboard = await this.prisma.biDashboard.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        widgets: true,
      },
    });

    if (!dashboard) {
      throw new NotFoundException(`BI Dashboard with ID ${id} not found`);
    }

    return dashboard;
  }

  async createWidget(tenantId: string, dto: CreateWidgetDto) {
    const dashboard = await this.prisma.biDashboard.findFirst({
      where: { id: dto.dashboardId, tenantId, deletedAt: null },
    });
    if (!dashboard) {
      throw new NotFoundException(`Dashboard with ID ${dto.dashboardId} not found`);
    }

    const validation = validateWidgetConfig({
      title: dto.title,
      chartType: dto.chartType,
      metricType: dto.metricType,
    });
    if (!validation.isValid) {
      throw new BadRequestException(`Widget configuration is invalid: ${validation.error}`);
    }

    return this.prisma.biWidget.create({
      data: {
        tenantId,
        dashboardId: dto.dashboardId,
        title: dto.title,
        chartType: dto.chartType,
        metricType: dto.metricType,
        config: dto.config,
      },
    });
  }

  async listWidgets(tenantId: string, dashboardId: string) {
    return this.prisma.biWidget.findMany({
      where: { tenantId, dashboardId },
      orderBy: { title: 'asc' },
    });
  }
}
