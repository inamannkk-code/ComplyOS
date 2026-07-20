import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWorkflowDto {
  @ApiProperty({ description: 'Workflow Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Workflow Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Trigger source type' })
  @IsString()
  @IsNotEmpty()
  triggerType!: string;

  @ApiProperty({ description: 'Visual workflow nodes/edges structure (JSON)' })
  @IsNotEmpty()
  definition!: any;
}

export class UpdateWorkflowDto {
  @ApiProperty({ description: 'Workflow Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Workflow Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Workflow definition nodes connections (JSON)', required: false })
  @IsOptional()
  definition?: any;

  @ApiProperty({
    description: 'Workflow Status',
    enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
    required: false,
  })
  @IsEnum(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
  @IsOptional()
  status?: string;
}

export class CreateInstanceDto {
  @ApiProperty({ description: 'Workflow Definition UUID' })
  @IsString()
  @IsNotEmpty()
  definitionId!: string;

  @ApiProperty({ description: 'Running variable context (JSON)', required: false })
  @IsOptional()
  context?: any;
}

export class UpdateTaskStatusDto {
  @ApiProperty({ description: 'Approval Task status', enum: ['COMPLETED', 'REJECTED'] })
  @IsEnum(['COMPLETED', 'REJECTED'])
  status!: string;

  @ApiProperty({ description: 'Assignee User UUID', required: false })
  @IsString()
  @IsOptional()
  assigneeId?: string;
}
