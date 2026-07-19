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
import { AssociationService } from './association.service';
import { LinkContactClientDto, UpdateLinkDto } from './dto/association.dto';

@ApiTags('Client-Contact Associations')
@Controller('contacts/:contactId/associations')
export class AssociationController {
  constructor(private readonly associationService: AssociationService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Link a contact to a client account' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async link(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('contactId') contactId: string,
    @Body() dto: LinkContactClientDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.associationService.linkContact(tenantId, contactId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all clients linked to a contact' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async getLinked(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('contactId') contactId: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.associationService.getLinkedClients(tenantId, contactId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact roles under linked client' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async updateLink(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('contactId') contactId: string,
    @Param('id') id: string,
    @Body() dto: UpdateLinkDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.associationService.updateLink(tenantId, contactId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Unlink a contact from a client' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async unlink(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('contactId') contactId: string,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.associationService.unlinkContact(tenantId, contactId, id);
  }
}
