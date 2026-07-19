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
import { BranchService } from './branch.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';

@ApiTags('Branch Management')
@Controller('branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new office branch' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateBranchDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.branchService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all office branches' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(@Headers('x-tenant-id') tenantIdHeader?: string) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.branchService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific office branch' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.branchService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update branch details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateBranchDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.branchService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a branch office' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.branchService.remove(tenantId, id);
  }
}
