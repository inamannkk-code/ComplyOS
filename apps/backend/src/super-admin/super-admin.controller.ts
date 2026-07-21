import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SuperAdminService } from './super-admin.service';

@ApiTags('Super Admin Controls')
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('telemetry')
  @ApiOperation({
    summary:
      'Aggregate platform-wide telemetry, billing estimates, and system resource diagnostics',
  })
  async getTelemetry() {
    return this.superAdminService.getTelemetry();
  }

  @Get('tenants')
  @ApiOperation({ summary: 'Get list of all registered tenant accounts' })
  async getTenants() {
    return this.superAdminService.getTenantsList();
  }

  @Post('tenants/:id/toggle-flag')
  @ApiOperation({ summary: 'Instantly lock/suspend or activate a tenant account' })
  async toggleTenantFlag(@Param('id') id: string, @Body('status') status: string) {
    const finalStatus = status || 'SUSPENDED';
    return this.superAdminService.toggleTenantStatus(id, finalStatus);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Retrieve system write actions audit trail' })
  async getAuditLogs() {
    return this.superAdminService.getPlatformAuditLogs();
  }
}
