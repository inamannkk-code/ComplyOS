import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReportDto {
  @ApiProperty({ description: 'Report Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Report Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Query dimensions, columns, and metrics (JSON)' })
  @IsNotEmpty()
  queryConfig!: any;
}

export class UpdateReportDto {
  @ApiProperty({ description: 'Report Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Report Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Query dimensions, columns, and metrics (JSON)', required: false })
  @IsOptional()
  queryConfig?: any;
}

export class CreateDashboardDto {
  @ApiProperty({ description: 'Dashboard Title' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Dashboard Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Grid Layout positioning widgets map (JSON)' })
  @IsNotEmpty()
  layout!: any;

  @ApiProperty({ description: 'Is visible globally to all staff' })
  @IsBoolean()
  @IsOptional()
  isGlobal?: boolean;
}

export class CreateWidgetDto {
  @ApiProperty({ description: 'Parent Dashboard UUID' })
  @IsString()
  @IsNotEmpty()
  dashboardId!: string;

  @ApiProperty({ description: 'Widget title card text' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    description: 'Chart view type',
    enum: ['LINE', 'BAR', 'PIE', 'GAUGE', 'KPI_CARD'],
  })
  @IsEnum(['LINE', 'BAR', 'PIE', 'GAUGE', 'KPI_CARD'])
  chartType!: string;

  @ApiProperty({
    description: 'KPI Metric Category',
    enum: ['REVENUE', 'COMPLIANCE_RATE', 'PRODUCTIVITY'],
  })
  @IsEnum(['REVENUE', 'COMPLIANCE_RATE', 'PRODUCTIVITY'])
  metricType!: string;

  @ApiProperty({ description: 'Custom chart visual configuration parameters (JSON)' })
  @IsNotEmpty()
  config!: any;
}
