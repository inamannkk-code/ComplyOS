import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsNumber,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ description: 'Task Title' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Detailed Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Associated Client UUID', required: false })
  @IsString()
  @IsOptional()
  clientId?: string;

  @ApiProperty({ description: 'Associated Engagement UUID', required: false })
  @IsString()
  @IsOptional()
  engagementId?: string;

  @ApiProperty({ description: 'Associated Job UUID', required: false })
  @IsString()
  @IsOptional()
  jobId?: string;

  @ApiProperty({ description: 'Parent Task UUID', required: false })
  @IsString()
  @IsOptional()
  parentTaskId?: string;

  @ApiProperty({
    description: 'Task Category type',
    enum: ['COMPLIANCE', 'BILLING', 'DOCUMENT_REQUEST', 'GENERAL'],
    default: 'GENERAL',
  })
  @IsEnum(['COMPLIANCE', 'BILLING', 'DOCUMENT_REQUEST', 'GENERAL'])
  @IsOptional()
  type?: string;

  @ApiProperty({ description: 'Priority level', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Start Date (ISO Date String)', required: false })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'Due Date (ISO Date String)' })
  @IsDateString()
  @IsNotEmpty()
  dueDate!: string;

  @ApiProperty({ description: 'Estimated Hours (number)', required: false })
  @IsNumber()
  @IsOptional()
  estimatedHours?: number;

  @ApiProperty({ description: 'Array of custom labels / tags', required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  labels?: string[];

  @ApiProperty({ description: 'Private Scope Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Primary Assignee UUID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ description: 'Primary Reviewer UUID', required: false })
  @IsString()
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Primary Approver UUID', required: false })
  @IsString()
  @IsOptional()
  approverId?: string;
}

export class UpdateTaskDto {
  @ApiProperty({ description: 'Task Title', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: 'Detailed Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Status description', required: false })
  @IsEnum(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Priority level', required: false })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Due Date', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ description: 'Estimated Hours', required: false })
  @IsNumber()
  @IsOptional()
  estimatedHours?: number;

  @ApiProperty({ description: 'Actual Hours spent', required: false })
  @IsNumber()
  @IsOptional()
  actualHours?: number;

  @ApiProperty({ description: 'Progress percentage (0-100)', required: false })
  @IsNumber()
  @IsOptional()
  progress?: number;

  @ApiProperty({ description: 'Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Primary Assignee UUID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;

  @ApiProperty({ description: 'Primary Reviewer UUID', required: false })
  @IsString()
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Primary Approver UUID', required: false })
  @IsString()
  @IsOptional()
  approverId?: string;
}
