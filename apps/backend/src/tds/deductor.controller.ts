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
import { TdsDeductorService } from './deductor.service';
import { CreateTdsDeductorDto, UpdateTdsDeductorDto } from './dto/deductor.dto';

@ApiTags('TDS Deductor Profile Management')
@Controller('tds/deductors')
export class TdsDeductorController {
  constructor(private readonly deductorService: TdsDeductorService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  private getUserId(userIdHeader?: string): string {
    if (!userIdHeader) {
      throw new UnauthorizedException('User context missing in headers');
    }
    return userIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Register a new TDS Deductor profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateTdsDeductorDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.deductorService.create(tenantId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List deductor profiles matching filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('clientId') clientId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.deductorService.findAll(tenantId, { search, status, clientId, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific deductor profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.deductorService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update deductor profile fields' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateTdsDeductorDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.deductorService.update(tenantId, userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a deductor profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.deductorService.remove(tenantId, userId, id);
  }
}
