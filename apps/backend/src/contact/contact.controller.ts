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
import { ContactService } from './contact.service';
import { CreateContactProfileDto, UpdateContactProfileDto } from './dto/contact-profile.dto';

@ApiTags('Contact Management')
@Controller('contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new corporate contact profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateContactProfileDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List contacts matching filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.findAll(tenantId, { search, status, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific contact profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact profile attributes' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateContactProfileDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a contact profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.remove(tenantId, id);
  }
}
