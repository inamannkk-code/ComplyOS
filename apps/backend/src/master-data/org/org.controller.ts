import { Controller, Get, Put, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { OrgService } from './org.service';
import { UpdateOrganizationDto } from './dto/organization.dto';

@ApiTags('Organization Management')
@Controller('org')
export class OrgController {
  constructor(private readonly orgService: OrgService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get current organization profile details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Organization profile data' })
  async getProfile(@Headers('x-tenant-id') tenantIdHeader?: string) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.orgService.getProfile(tenantId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update organization profile details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiResponse({ status: 200, description: 'Organization profile updated' })
  async updateProfile(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: UpdateOrganizationDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.orgService.updateProfile(tenantId, dto);
  }
}
