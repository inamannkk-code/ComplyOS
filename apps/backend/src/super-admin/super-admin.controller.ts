import { Controller, Get, Post, Body, Param, Headers, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { SuperAdminService } from './super-admin.service';

@ApiTags('Super Admin Controls')
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  private checkSuperAdminRole(roleHeader?: string) {
    if (roleHeader && !['SUPER_ADMIN', 'ADMIN'].includes(roleHeader.toUpperCase())) {
      throw new ForbiddenException('Access denied. Requires SUPER_ADMIN privileges.');
    }
  }

  @Get('telemetry')
  @ApiOperation({
    summary:
      'Aggregate platform-wide telemetry, billing estimates, and system resource diagnostics',
  })
  @ApiHeader({ name: 'x-user-role', required: false })
  async getTelemetry(@Headers('x-user-role') roleHeader?: string) {
    this.checkSuperAdminRole(roleHeader);
    return this.superAdminService.getTelemetry();
  }

  @Get('tenants')
  @ApiOperation({ summary: 'Get list of all registered tenant accounts' })
  @ApiHeader({ name: 'x-user-role', required: false })
  async getTenants(@Headers('x-user-role') roleHeader?: string) {
    this.checkSuperAdminRole(roleHeader);
    return this.superAdminService.getTenantsList();
  }

  @Post('tenants/:id/toggle-flag')
  @ApiOperation({ summary: 'Instantly lock/suspend or activate a tenant account' })
  @ApiHeader({ name: 'x-user-role', required: false })
  async toggleTenantFlag(
    @Param('id') id: string,
    @Body('status') status: string,
    @Headers('x-user-role') roleHeader?: string,
  ) {
    this.checkSuperAdminRole(roleHeader);
    const finalStatus = status || 'SUSPENDED';
    return this.superAdminService.toggleTenantStatus(id, finalStatus);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Retrieve system write actions audit trail' })
  @ApiHeader({ name: 'x-user-role', required: false })
  async getAuditLogs(@Headers('x-user-role') roleHeader?: string) {
    this.checkSuperAdminRole(roleHeader);
    return this.superAdminService.getPlatformAuditLogs();
  }
}
