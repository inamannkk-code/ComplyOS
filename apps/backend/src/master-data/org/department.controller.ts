import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';

@ApiTags('Department Management')
@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new department' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateDepartmentDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.departmentService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all departments' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(@Headers('x-tenant-id') tenantIdHeader?: string) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.departmentService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific department' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.departmentService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update department details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.departmentService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a department' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.departmentService.remove(tenantId, id);
  }
}
