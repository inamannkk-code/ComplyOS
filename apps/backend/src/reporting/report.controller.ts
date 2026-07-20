import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { ReportService } from './report.service';
import {
  CreateReportDto,
  UpdateReportDto,
  CreateDashboardDto,
  CreateWidgetDto,
} from './dto/report.dto';

@ApiTags('Business Intelligence & Executive BI Reporting')
@Controller('reporting')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post('reports')
  @ApiOperation({ summary: 'Create a custom drag-and-drop report layout view' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createReport(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateReportDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.createReport(tenantId, dto);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List saved report definition templates' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listReports(@Headers('x-tenant-id') tenantIdHeader: string | undefined) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.listReports(tenantId);
  }

  @Get('reports/:id')
  @ApiOperation({ summary: 'Get details of a report definition template' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findReport(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.findReport(tenantId, id);
  }

  @Put('reports/:id')
  @ApiOperation({ summary: 'Update query dimensions configurations on a custom report' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async updateReport(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateReportDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.updateReport(tenantId, id, dto);
  }

  @Delete('reports/:id')
  @ApiOperation({ summary: 'Soft delete a custom report definition template' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async removeReport(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.removeReport(tenantId, id);
  }

  @Post('dashboards')
  @ApiOperation({ summary: 'Register a new dashboard layout map' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createDashboard(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateDashboardDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.createDashboard(tenantId, dto);
  }

  @Get('dashboards')
  @ApiOperation({ summary: 'List saved dashboard layouts' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listDashboards(@Headers('x-tenant-id') tenantIdHeader: string | undefined) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.listDashboards(tenantId);
  }

  @Get('dashboards/:id')
  @ApiOperation({ summary: 'Get details and widgets cards configurations of a dashboard' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findDashboard(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.findDashboard(tenantId, id);
  }

  @Post('widgets')
  @ApiOperation({ summary: 'Register a new chart widget card within a dashboard' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createWidget(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateWidgetDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.createWidget(tenantId, dto);
  }

  @Get('widgets')
  @ApiOperation({ summary: 'List widget configurations matching dashboard ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listWidgets(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('dashboardId') dashboardId: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.reportService.listWidgets(tenantId, dashboardId);
  }
}
