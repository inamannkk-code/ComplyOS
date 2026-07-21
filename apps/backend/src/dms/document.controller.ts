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
import { DocumentService } from './document.service';
import { CreateDocumentDto, UpdateDocumentDto, CreateFolderDto } from './dto/document.dto';

@ApiTags('Document Management System (DMS)')
@Controller('dms')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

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

  @Post('folders')
  @ApiOperation({ summary: 'Create a new repository directory folder' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createFolder(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateFolderDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.documentService.createFolder(tenantId, dto);
  }

  @Get('folders')
  @ApiOperation({ summary: 'List nested folders matching parent directory' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listFolders(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('parentId') parentId?: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.documentService.listFolders(tenantId, parentId);
  }

  @Post('documents')
  @ApiOperation({ summary: 'Register a new document upload profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateDocumentDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.documentService.create(tenantId, userId, dto);
  }

  @Get('search')
  @ApiOperation({ summary: 'Perform full-text search across document metadata and OCR content' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async search(@Headers('x-tenant-id') tenantIdHeader: string | undefined, @Query('q') q: string) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.documentService.search(tenantId, q || '');
  }

  @Get('documents')
  @ApiOperation({ summary: 'List metadata files matching search filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('status') status?: string,
    @Query('clientId') clientId?: string,
    @Query('folderId') folderId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.documentService.findAll(tenantId, {
      search,
      category,
      status,
      clientId,
      folderId,
      page,
      limit,
    });
  }

  @Get('documents/:id')
  @ApiOperation({ summary: 'Get details and version history of a document profile' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.documentService.findOne(tenantId, id);
  }

  @Put('documents/:id')
  @ApiOperation({ summary: 'Modify approval status, starring status, or reviewer notes' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.documentService.update(tenantId, userId, id, dto);
  }

  @Delete('documents/:id')
  @ApiOperation({ summary: 'Soft delete a document' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.documentService.remove(tenantId, userId, id);
  }
}
