import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaxpayerProfileDto {
  @ApiProperty({ description: 'Indian Permanent Account Number (PAN)' })
  @IsString()
  @IsNotEmpty()
  pan!: string;

  @ApiProperty({ description: 'Indian Aadhaar Number', required: false })
  @IsString()
  @IsOptional()
  aadhaar?: string;

  @ApiProperty({ description: 'Client UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({
    description: 'Taxpayer Entity Category type',
    enum: ['INDIVIDUAL', 'HUF', 'FIRM', 'LLP', 'COMPANY', 'TRUST', 'OTHER'],
  })
  @IsEnum(['INDIVIDUAL', 'HUF', 'FIRM', 'LLP', 'COMPANY', 'TRUST', 'OTHER'])
  taxpayerType!: string;

  @ApiProperty({
    description: 'Residential Status',
    enum: ['RESIDENT', 'NON_RESIDENT', 'NOT_ORDINARY_RESIDENT'],
  })
  @IsEnum(['RESIDENT', 'NON_RESIDENT', 'NOT_ORDINARY_RESIDENT'])
  residentialStatus!: string;

  @ApiProperty({ description: 'Financial Year (e.g. FY 2025-26)' })
  @IsString()
  @IsNotEmpty()
  financialYear!: string;

  @ApiProperty({ description: 'Assessment Year (e.g. AY 2026-27)' })
  @IsString()
  @IsNotEmpty()
  assessmentYear!: string;

  @ApiProperty({ description: 'Nature of Business or Profession description', required: false })
  @IsString()
  @IsOptional()
  businessNature?: string;

  @ApiProperty({
    description: 'Indian Tax Deduction Account Number (TAN) if applicable',
    required: false,
  })
  @IsString()
  @IsOptional()
  tan?: string;

  @ApiProperty({ description: 'GSTIN identifier linkage if applicable', required: false })
  @IsString()
  @IsOptional()
  gstLink?: string;
}

export class UpdateTaxpayerProfileDto {
  @ApiProperty({ description: 'Residential Status', required: false })
  @IsEnum(['RESIDENT', 'NON_RESIDENT', 'NOT_ORDINARY_RESIDENT'])
  @IsOptional()
  residentialStatus?: string;

  @ApiProperty({
    description: 'Status description',
    enum: ['ACTIVE', 'SUSPENDED', 'INACTIVE'],
    required: false,
  })
  @IsEnum(['ACTIVE', 'SUSPENDED', 'INACTIVE'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Nature of Business or Profession description', required: false })
  @IsString()
  @IsOptional()
  businessNature?: string;

  @ApiProperty({ description: 'GSTIN linkage', required: false })
  @IsString()
  @IsOptional()
  gstLink?: string;
}
