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
import { ContactService } from './contact.service';
import { CreateContactDto, UpdateContactDto } from './dto/contact.dto';

@ApiTags('Client Contacts')
@Controller('clients/:clientId/contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new client contact person' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
    @Body() dto: CreateContactDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.create(tenantId, clientId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all contact persons under a client account' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.findAll(tenantId, clientId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
    @Param('id') id: string,
    @Body() dto: UpdateContactDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.update(tenantId, clientId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a client contact person' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('clientId') clientId: string,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.contactService.remove(tenantId, clientId, id);
  }
}
