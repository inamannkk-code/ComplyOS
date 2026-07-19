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
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@ApiTags('Task Management')
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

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
  @ApiOperation({ summary: 'Create a new operational task' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Body() dto: CreateTaskDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.taskService.create(tenantId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks matching filters' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('clientId') clientId?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.taskService.findAll(tenantId, {
      search,
      status,
      priority,
      clientId,
      assigneeId,
      page,
      limit,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific task workspace' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.taskService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update task execution details' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.taskService.update(tenantId, userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a task' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'Authenticated User UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Headers('x-user-id') userIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    const userId = this.getUserId(userIdHeader);
    return this.taskService.remove(tenantId, userId, id);
  }
}
