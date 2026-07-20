import { IsString, IsNotEmpty, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateComplianceEventDto {
  @ApiProperty({ description: 'Compliance Event Name (e.g. GSTR-1 Filing)' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Associated Corporate Client UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({
    description: 'Associated Engagement UUID if tied to standard scope',
    required: false,
  })
  @IsString()
  @IsOptional()
  engagementId?: string;

  @ApiProperty({
    description: 'Statutory compliance category type',
    enum: [
      'GST',
      'INCOME_TAX',
      'TDS',
      'ROC',
      'AUDIT',
      'PF',
      'ESI',
      'PROFESSIONAL_TAX',
      'LABOUR_LAW',
      'COMPANY_SECRETARIAL',
      'CUSTOM',
    ],
  })
  @IsEnum([
    'GST',
    'INCOME_TAX',
    'TDS',
    'ROC',
    'AUDIT',
    'PF',
    'ESI',
    'PROFESSIONAL_TAX',
    'LABOUR_LAW',
    'COMPANY_SECRETARIAL',
    'CUSTOM',
  ])
  category!: string;

  @ApiProperty({ description: 'Financial Year (e.g. FY 2026-27)' })
  @IsString()
  @IsNotEmpty()
  financialYear!: string;

  @ApiProperty({ description: 'Governing statutory act / applicable law', required: false })
  @IsString()
  @IsOptional()
  applicableLaw?: string;

  @ApiProperty({ description: 'Statutory Due Date (ISO format)' })
  @IsDateString()
  @IsNotEmpty()
  dueDate!: string;

  @ApiProperty({ description: 'Priority context', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Statutory filing details', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Scope Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Assigned Department / Group', required: false })
  @IsString()
  @IsOptional()
  assignedTeam?: string;

  @ApiProperty({ description: 'Primary Assignee User UUID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ description: 'Primary Reviewer User UUID', required: false })
  @IsString()
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Primary Approver User UUID', required: false })
  @IsString()
  @IsOptional()
  approverId?: string;
}

export class UpdateComplianceEventDto {
  @ApiProperty({ description: 'Compliance Event Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Filing date (ISO format)', required: false })
  @IsDateString()
  @IsOptional()
  filingDate?: string;

  @ApiProperty({
    description: 'Current filing status',
    enum: ['PENDING', 'FILING', 'COMPLETED', 'OVERDUE', 'WAITING_CLIENT'],
    required: false,
  })
  @IsEnum(['PENDING', 'FILING', 'COMPLETED', 'OVERDUE', 'WAITING_CLIENT'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Priority context', required: false })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Scope Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Primary Assignee User UUID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ description: 'Primary Reviewer User UUID', required: false })
  @IsString()
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Primary Approver User UUID', required: false })
  @IsString()
  @IsOptional()
  approverId?: string;
}
