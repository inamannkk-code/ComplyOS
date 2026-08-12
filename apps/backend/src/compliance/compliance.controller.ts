import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Headers,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { NoticeIngestDto } from './dto/notice-ingest.dto';
import { BulkStatusUpdateDto } from './dto/bulk-status.dto';

@ApiTags('Compliance Core')
@Controller('compliance')
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('calendar')
  @ApiOperation({ summary: 'Get list of compliance tasks for the calendar view' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getCalendar(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Query('month') month?: string,
    @Query('branchId') branchId?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('status') status?: string,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.complianceService.getCalendar(tenantId, {
      month,
      branchId,
      assigneeId,
      status,
    });
  }

  @Post('transition')
  @ApiOperation({ summary: 'Execute strict task status state machine transition' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  @ApiHeader({ name: 'x-user-id', required: false })
  async transition(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-user-id') userIdHeader: string,
    @Body() body: { taskId: string; targetStatus: string },
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    const userId = userIdHeader || '26602014-66d8-4c6a-8c2d-577326212356';

    if (!body.taskId || !body.targetStatus) {
      throw new BadRequestException('taskId and targetStatus parameters are required');
    }

    return this.complianceService.transitionTaskStatus(
      tenantId,
      body.taskId,
      userId,
      body.targetStatus,
    );
  }

  @Post('bulk-status-update')
  @ApiOperation({ summary: 'Transition state of multiple compliance tasks simultaneously' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async bulkStatusUpdate(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body() dto: BulkStatusUpdateDto,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.complianceService.bulkStatusUpdate(tenantId, dto.taskIds, dto.status);
  }

  @Post('notices/ingest')
  @ApiOperation({ summary: 'Log a new statutory legal notice from regulator' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async ingestNotice(@Headers('x-tenant-id') tenantIdHeader: string, @Body() dto: NoticeIngestDto) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.complianceService.ingestNotice(tenantId, dto);
  }

  @Post('compile')
  @ApiOperation({ summary: 'Compile dynamic tasks for client mappings' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async compile(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body() body: { filingPeriodId: string },
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    if (!body.filingPeriodId) {
      throw new BadRequestException('filingPeriodId is required');
    }
    return this.complianceService.compileFilingTasks(tenantId, body.filingPeriodId);
  }

  @Post('extend')
  @ApiOperation({ summary: 'Bulk extend compliance filing due dates' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async extend(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body() body: { statutoryMasterId: string; filingPeriodId: string; extendedDueDate: string },
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    if (!body.statutoryMasterId || !body.filingPeriodId || !body.extendedDueDate) {
      throw new BadRequestException(
        'statutoryMasterId, filingPeriodId, and extendedDueDate are required',
      );
    }
    return this.complianceService.bulkExtendDueDate(
      tenantId,
      body.statutoryMasterId,
      body.filingPeriodId,
      new Date(body.extendedDueDate),
    );
  }

  @Post('tasks/:id/attach')
  @ApiOperation({ summary: 'Attach a working paper and auto-transition state' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  @ApiHeader({ name: 'x-user-id', required: false })
  async attach(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Headers('x-user-id') userIdHeader: string,
    @Param('id') id: string,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    const userId = userIdHeader || '26602014-66d8-4c6a-8c2d-577326212356';
    return this.complianceService.attachDocumentAndTransition(tenantId, id, userId);
  }

  @Post('tasks')
  @ApiOperation({ summary: 'Create new statutory compliance filing task' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async createComplianceTask(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body()
    body: { clientId: string; statutoryMasterId?: string; dueDate: string; status?: string },
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    if (!body.clientId || !body.dueDate) {
      throw new BadRequestException('clientId and dueDate parameters are required');
    }
    return this.complianceService.createComplianceTask(tenantId, {
      clientId: body.clientId,
      statutoryMasterId: body.statutoryMasterId,
      dueDate: new Date(body.dueDate),
      status: body.status,
    });
  }
}
