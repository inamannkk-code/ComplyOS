import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsPAN, IsGSTIN, IsCIN, IsTAN } from '../validators/tax-id.validator';

export class CreateClientDto {
  @ApiProperty({ description: 'Legal name of the client company' })
  @IsString()
  @IsNotEmpty()
  legalName!: string;

  @ApiProperty({ description: 'Trade Name / Brand Name', required: false })
  @IsString()
  @IsOptional()
  tradeName?: string;

  @ApiProperty({
    description: 'Corporate registration category',
    enum: [
      'INDIVIDUAL',
      'PROPRIETORSHIP',
      'PARTNERSHIP',
      'LLP',
      'PRIVATE_LTD',
      'PUBLIC_LTD',
      'TRUST',
      'SOCIETY',
      'NGO',
    ],
  })
  @IsEnum([
    'INDIVIDUAL',
    'PROPRIETORSHIP',
    'PARTNERSHIP',
    'LLP',
    'PRIVATE_LTD',
    'PUBLIC_LTD',
    'TRUST',
    'SOCIETY',
    'NGO',
  ])
  businessType!: string;

  @ApiProperty({ description: 'Permanent Account Number (PAN)', required: false })
  @IsPAN()
  @IsOptional()
  pan?: string;

  @ApiProperty({ description: 'Tax Deduction Account Number (TAN)', required: false })
  @IsTAN()
  @IsOptional()
  tan?: string;

  @ApiProperty({ description: 'GST Registration Number', required: false })
  @IsGSTIN()
  @IsOptional()
  gstin?: string;

  @ApiProperty({ description: 'Corporate Identification Number (CIN)', required: false })
  @IsCIN()
  @IsOptional()
  cin?: string;

  @ApiProperty({ description: 'Physical Billing Address' })
  @IsString()
  @IsNotEmpty()
  billingAddress!: string;

  @ApiProperty({ description: 'State Code (e.g. MH for Maharashtra, DL for Delhi)' })
  @IsString()
  @IsNotEmpty()
  stateCode!: string;

  @ApiProperty({ description: 'Group ID category', required: false })
  @IsString()
  @IsOptional()
  clientGroupId?: string;
}

export class UpdateClientDto {
  @ApiProperty({ description: 'Legal name of the client company', required: false })
  @IsString()
  @IsOptional()
  legalName?: string;

  @ApiProperty({ description: 'Trade Name / Brand Name', required: false })
  @IsString()
  @IsOptional()
  tradeName?: string;

  @ApiProperty({ description: 'Physical Billing Address', required: false })
  @IsString()
  @IsOptional()
  billingAddress?: string;

  @ApiProperty({ description: 'State Code', required: false })
  @IsString()
  @IsOptional()
  stateCode?: string;

  @ApiProperty({ description: 'Is Client Account active', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
