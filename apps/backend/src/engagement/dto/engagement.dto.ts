import { IsString, IsNotEmpty, IsOptional, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEngagementDto {
  @ApiProperty({ description: 'Unique alphanumeric Engagement Code' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Descriptive Engagement Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Associated Client UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({
    description: 'Engagement category type',
    enum: [
      'GST',
      'INCOME_TAX',
      'TDS',
      'ROC',
      'AUDIT',
      'ACCOUNTING',
      'PAYROLL',
      'COMPANY_FORMATION',
      'REGISTRATION',
      'CERTIFICATION',
      'ADVISORY',
      'CUSTOM',
    ],
  })
  @IsEnum([
    'GST',
    'INCOME_TAX',
    'TDS',
    'ROC',
    'AUDIT',
    'ACCOUNTING',
    'PAYROLL',
    'COMPANY_FORMATION',
    'REGISTRATION',
    'CERTIFICATION',
    'ADVISORY',
    'CUSTOM',
  ])
  type!: string;

  @ApiProperty({ description: 'Financial Year (e.g. FY 2026-27)' })
  @IsString()
  @IsNotEmpty()
  financialYear!: string;

  @ApiProperty({ description: 'Start Date (ISO date string)' })
  @IsDateString()
  @IsNotEmpty()
  startDate!: string;

  @ApiProperty({ description: 'Due Date (ISO date string)' })
  @IsDateString()
  @IsNotEmpty()
  dueDate!: string;

  @ApiProperty({ description: 'Priority level', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Department Name', required: false })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiProperty({ description: 'Assigned Team Name', required: false })
  @IsString()
  @IsOptional()
  assignedTeam?: string;

  @ApiProperty({ description: 'Assigned Partner UUID', required: false })
  @IsString()
  @IsOptional()
  partnerId?: string;

  @ApiProperty({ description: 'Assigned Manager UUID', required: false })
  @IsString()
  @IsOptional()
  managerId?: string;

  @ApiProperty({ description: 'Assigned Team Lead UUID', required: false })
  @IsString()
  @IsOptional()
  teamLeadId?: string;

  @ApiProperty({ description: 'Budgeted Hours (number)', required: false })
  @IsNumber()
  @IsOptional()
  budgetHours?: number;

  @ApiProperty({ description: 'Estimated Cost budget', required: false })
  @IsNumber()
  @IsOptional()
  estimatedCost?: number;

  @ApiProperty({ description: 'Scope Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateEngagementDto {
  @ApiProperty({ description: 'Descriptive Engagement Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Status description', required: false })
  @IsEnum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'SUSPENDED', 'CANCELLED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Priority level', required: false })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Assigned Partner UUID', required: false })
  @IsString()
  @IsOptional()
  partnerId?: string;

  @ApiProperty({ description: 'Assigned Manager UUID', required: false })
  @IsString()
  @IsOptional()
  managerId?: string;

  @ApiProperty({ description: 'Assigned Team Lead UUID', required: false })
  @IsString()
  @IsOptional()
  teamLeadId?: string;

  @ApiProperty({ description: 'Budgeted Hours', required: false })
  @IsNumber()
  @IsOptional()
  budgetHours?: number;

  @ApiProperty({ description: 'Estimated Cost', required: false })
  @IsNumber()
  @IsOptional()
  estimatedCost?: number;

  @ApiProperty({ description: 'Scope Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
