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
import { WorkflowService } from './workflow.service';
import {
  CreateWorkflowDto,
  UpdateWorkflowDto,
  CreateInstanceDto,
  UpdateTaskStatusDto,
} from './dto/workflow.dto';

@ApiTags('Workflow Automation & Process Engine')
@Controller('workflows')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  private getTenantId(tenantIdHeader?: string): string {
    if (!tenantIdHeader) {
      throw new UnauthorizedException('Tenant context missing in headers');
    }
    return tenantIdHeader;
  }

  @Post()
  @ApiOperation({ summary: 'Register a new visual workflow process template' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async create(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateWorkflowDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.create(tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List workflow process templates' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findAll(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.findAll(tenantId, { search, status, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific workflow' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async findOne(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update visual nodes graph structure or status' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async update(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateWorkflowDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a workflow' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async remove(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('id') id: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.remove(tenantId, id);
  }

  @Post('instances')
  @ApiOperation({ summary: 'Start a new asynchronous execution instance of a workflow template' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async startInstance(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Body() dto: CreateInstanceDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.startInstance(tenantId, dto);
  }

  @Get('instances')
  @ApiOperation({ summary: 'List executing or completed instances matching filter' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async listInstances(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Query('definitionId') definitionId?: string,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.listInstances(tenantId, definitionId);
  }

  @Put('tasks/:taskId')
  @ApiOperation({ summary: 'Update execution status of an active human approval task node' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Active Tenant UUID' })
  async updateTaskStatus(
    @Headers('x-tenant-id') tenantIdHeader: string | undefined,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskStatusDto,
  ) {
    const tenantId = this.getTenantId(tenantIdHeader);
    return this.workflowService.updateTaskStatus(tenantId, taskId, dto);
  }
}
