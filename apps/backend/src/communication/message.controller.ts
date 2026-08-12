import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { MessageService } from './message.service';
import { CreateConversationDto, CreateMessageDto, CreateTemplateDto } from './dto/message.dto';

@ApiTags('Unified Messaging Hub')
@Controller('communication')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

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

  @Post('conversations')
  @ApiOperation({ summary: 'Start a new messaging thread conversation' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createConversation(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateConversationDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.createConversation(tenantId, dto);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'List messaging thread conversations' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listConversations(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('clientId') clientId?: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.listConversations(tenantId, clientId);
  }

  @Post('messages')
  @ApiOperation({ summary: 'Send a message inside an active conversation thread' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async createMessage(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateMessageDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.messageService.createMessage(tenantId, userId, dto);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get details and messages history for a conversation thread' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findConversation(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.findConversation(tenantId, id);
  }

  @Post('templates')
  @ApiOperation({ summary: 'Register a new notification variable template' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async createTemplate(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateTemplateDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.createTemplate(tenantId, dto);
  }

  @Get('templates')
  @ApiOperation({ summary: 'List notification templates matching type channel' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listTemplates(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('type') type?: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.listTemplates(tenantId, type);
  }

  @Get('notifications')
  @ApiOperation({ summary: 'Get in-app user notifications' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiHeader({ name: 'x-user-id', required: true })
  async listNotifications(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.messageService.listNotifications(tenantId, userId);
  }

  @Post('notifications')
  @ApiOperation({ summary: 'Dispatch in-app notification to user' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  async createNotification(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() body: { userId: string; title: string; message: string },
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.messageService.createNotification(tenantId, body.userId, body.title, body.message);
  }

  @Get('notifications/read-all')
  @ApiOperation({ summary: 'Mark all user notifications as READ' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiHeader({ name: 'x-user-id', required: true })
  async markAllRead(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.messageService.markAllNotificationsAsRead(tenantId, userId);
  }
}
