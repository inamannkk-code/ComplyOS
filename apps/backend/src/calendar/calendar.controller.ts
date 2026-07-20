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
import { CalendarService } from './calendar.service';
import {
  CreateCalendarEventDto,
  UpdateCalendarEventDto,
  UpdateInvitationStatusDto,
} from './dto/calendar.dto';

@ApiTags('Calendar & Meeting Management')
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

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

  @Post('events')
  @ApiOperation({ summary: 'Schedule a new calendar meeting or event' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateCalendarEventDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.calendarService.create(tenantId, userId, dto);
  }

  @Get('events')
  @ApiOperation({ summary: 'List calendar events matching range filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.calendarService.findAll(tenantId, { search, type, start, end });
  }

  @Get('events/:id')
  @ApiOperation({ summary: 'Get details of a scheduled event workspace' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.calendarService.findOne(tenantId, id);
  }

  @Put('events/:id')
  @ApiOperation({ summary: 'Reschedule or modify calendar event properties' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateCalendarEventDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.calendarService.update(tenantId, userId, id, dto);
  }

  @Delete('events/:id')
  @ApiOperation({ summary: 'Cancel and soft-delete a scheduled event' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.calendarService.remove(tenantId, userId, id);
  }

  @Put('events/:id/invitations')
  @ApiOperation({ summary: 'Update invitation response status' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async updateInvitation(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Query('email') email: string,
    @Body() dto: UpdateInvitationStatusDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.calendarService.updateInvitation(tenantId, id, email, dto.status);
  }
}
