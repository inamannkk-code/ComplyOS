import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Query,
  Headers,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { HrisService } from './hris.service';
import { UpdateEmployeeDto } from './dto/employee.dto';
import { MarkAttendanceDto } from './dto/attendance.dto';

@ApiTags('HRIS & Payroll Core')
@Controller('hris')
export class HrisController {
  constructor(private readonly hrisService: HrisService) {}

  @Get('employees')
  @ApiOperation({ summary: 'Get list of active employees' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getEmployees(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Query('search') search?: string,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.hrisService.findEmployees(tenantId, search);
  }

  @Get('employees/:id')
  @ApiOperation({ summary: 'Get profile details of a single employee' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getEmployee(@Headers('x-tenant-id') tenantIdHeader: string, @Param('id') id: string) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.hrisService.findEmployee(tenantId, id);
  }

  @Put('employees/:id')
  @ApiOperation({ summary: 'Update employee HRIS contract details' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async updateEmployee(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.hrisService.updateEmployee(tenantId, id, dto);
  }

  @Post('attendance/mark')
  @ApiOperation({ summary: 'Mark check-in log status for a list of employees in bulk' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async markAttendance(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Body() dto: MarkAttendanceDto,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    return this.hrisService.markAttendance(tenantId, dto);
  }

  @Get('attendance')
  @ApiOperation({ summary: 'Get daily attendance logs matching date parameter' })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getAttendance(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Query('date') date?: string,
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    if (!date) {
      throw new BadRequestException('Query date parameter (YYYY-MM-DD) is required');
    }
    return this.hrisService.getAttendanceList(tenantId, date);
  }

  @Get('payroll/summary')
  @ApiOperation({
    summary: 'Get department monthly payroll, TDS deductions, and penalty estimations',
  })
  @ApiHeader({ name: 'x-tenant-id', required: false })
  async getPayrollSummary(
    @Headers('x-tenant-id') tenantIdHeader: string,
    @Query('department') department?: string,
    @Query('month') month?: string, // YYYY-MM
  ) {
    const tenantId = tenantIdHeader || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
    if (!department || !month) {
      throw new BadRequestException('Query parameters department and month (YYYY-MM) are required');
    }
    return this.hrisService.getPayrollSummary(tenantId, department, month);
  }
}
