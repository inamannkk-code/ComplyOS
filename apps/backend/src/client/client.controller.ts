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
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { AccessControlGuard } from '../shared-kernel/guards/access-control.guard';

@ApiTags('Client Management')
@Controller('clients')
@UseGuards(AccessControlGuard)
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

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
  @ApiOperation({ summary: 'Onboard a new client account profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateClientDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.clientService.create(tenantId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List client accounts matching search filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('businessType') businessType?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.clientService.findAll(tenantId, { search, businessType, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a client account' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.clientService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update client account details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateClientDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.clientService.update(tenantId, userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a client account' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.clientService.remove(tenantId, userId, id);
  }
}
