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
import { BillingServiceService } from './service.service';
import { CreateBillingServiceDto, UpdateBillingServiceDto } from './dto/service.dto';

@ApiTags('Billing Service Catalog')
@Controller('billing/services')
export class BillingServiceController {
  constructor(private readonly serviceService: BillingServiceService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Register a new service catalog rate item' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateBillingServiceDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.serviceService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List services matching pagination filter' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.serviceService.findAll(tenantId, { search, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific service' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.serviceService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update default price or tax rules' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateBillingServiceDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.serviceService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a catalog item' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.serviceService.remove(tenantId, id);
  }
}
