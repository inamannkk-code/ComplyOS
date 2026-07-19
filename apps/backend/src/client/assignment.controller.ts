import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { AssignmentService } from './assignment.service';

class AssignUserDto {
  userId!: string;
  roleInClient!: string;
}

@ApiTags('Client Team Assignments')
@Controller('clients/:clientId/assignments')
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Assign a staff member to a client' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async assign(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
    @Body() dto: AssignUserDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.assignmentService.assignUser(tenantId, clientId, dto.userId, dto.roleInClient);
  }

  @Get()
  @ApiOperation({ summary: 'Get assigned staff members for a client' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async getAssignments(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.assignmentService.getAssignments(tenantId, clientId);
  }

  @Delete()
  @ApiOperation({ summary: 'Remove a staff assignment from a client' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
    @Query('userId') userId: string,
    @Query('roleInClient') roleInClient: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.assignmentService.removeAssignment(tenantId, clientId, userId, roleInClient);
  }
}
