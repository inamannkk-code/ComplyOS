import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRocCompanyDto {
  @ApiProperty({ description: 'Indian Corporate Identification Number (CIN)' })
  @IsString()
  @IsNotEmpty()
  cin!: string;

  @ApiProperty({ description: 'Company Name' })
  @IsString()
  @IsNotEmpty()
  companyName!: string;

  @ApiProperty({
    description: 'Company category type',
    enum: ['PRIVATE_LTD', 'PUBLIC_LTD', 'OPC', 'LLP', 'OTHER'],
  })
  @IsEnum(['PRIVATE_LTD', 'PUBLIC_LTD', 'OPC', 'LLP', 'OTHER'])
  companyType!: string;

  @ApiProperty({ description: 'Client UUID link' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({ description: 'ROC Jurisdiction' })
  @IsString()
  @IsNotEmpty()
  rocJurisdiction!: string;

  @ApiProperty({ description: 'Incorporation Date (ISO Date)' })
  @IsDateString()
  @IsNotEmpty()
  incorporationDate!: string;

  @ApiProperty({ description: 'Registered Office address', required: false })
  @IsString()
  @IsOptional()
  registeredOffice?: string;

  @ApiProperty({ description: 'Authorized Share Capital' })
  @IsNumber()
  @IsNotEmpty()
  authorizedCapital!: number;

  @ApiProperty({ description: 'Paid-up Share Capital' })
  @IsNumber()
  @IsNotEmpty()
  paidUpCapital!: number;

  @ApiProperty({ description: 'PAN', required: false })
  @IsString()
  @IsOptional()
  pan?: string;

  @ApiProperty({ description: 'TAN', required: false })
  @IsString()
  @IsOptional()
  tan?: string;

  @ApiProperty({ description: 'GSTIN', required: false })
  @IsString()
  @IsOptional()
  gstin?: string;
}

export class UpdateRocCompanyDto {
  @ApiProperty({ description: 'Registered Office address', required: false })
  @IsString()
  @IsOptional()
  registeredOffice?: string;

  @ApiProperty({ description: 'Authorized Share Capital', required: false })
  @IsNumber()
  @IsOptional()
  authorizedCapital?: number;

  @ApiProperty({ description: 'Paid-up Share Capital', required: false })
  @IsNumber()
  @IsOptional()
  paidUpCapital?: number;

  @ApiProperty({
    description: 'Filing status',
    enum: ['ACTIVE', 'DISSOLVED', 'LIQUIDATED'],
    required: false,
  })
  @IsEnum(['ACTIVE', 'DISSOLVED', 'LIQUIDATED'])
  @IsOptional()
  status?: string;
}
