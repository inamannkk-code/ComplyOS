import { IsString, IsNotEmpty, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGstRegistrationDto {
  @ApiProperty({ description: 'Indian GST Identification Number (GSTIN)' })
  @IsString()
  @IsNotEmpty()
  gstin!: string;

  @ApiProperty({ description: 'Corporate Trade Name' })
  @IsString()
  @IsNotEmpty()
  tradeName!: string;

  @ApiProperty({ description: 'Corporate Legal Name' })
  @IsString()
  @IsNotEmpty()
  legalName!: string;

  @ApiProperty({ description: 'Associated Client UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({
    description: 'Registration Type',
    enum: ['REGULAR', 'COMPOSITION', 'CASUAL', 'ISD', 'NON_RESIDENT'],
  })
  @IsEnum(['REGULAR', 'COMPOSITION', 'CASUAL', 'ISD', 'NON_RESIDENT'])
  registrationType!: string;

  @ApiProperty({ description: 'Registration Date (ISO Date)' })
  @IsDateString()
  @IsNotEmpty()
  registrationDate!: string;

  @ApiProperty({ description: 'State / Union Territory Code' })
  @IsString()
  @IsNotEmpty()
  state!: string;

  @ApiProperty({ description: 'Local Jurisdictional Circle / Range name', required: false })
  @IsString()
  @IsOptional()
  jurisdiction?: string;

  @ApiProperty({
    description: 'Business entity constitution',
    enum: ['PROPRIETORSHIP', 'PARTNERSHIP', 'PVT_LTD', 'LLP', 'PUBLIC_LTD', 'TRUST', 'OTHER'],
  })
  @IsEnum(['PROPRIETORSHIP', 'PARTNERSHIP', 'PVT_LTD', 'LLP', 'PUBLIC_LTD', 'TRUST', 'OTHER'])
  businessType!: string;
}

export class UpdateGstRegistrationDto {
  @ApiProperty({ description: 'Corporate Trade Name', required: false })
  @IsString()
  @IsOptional()
  tradeName?: string;

  @ApiProperty({ description: 'Corporate Legal Name', required: false })
  @IsString()
  @IsOptional()
  legalName?: string;

  @ApiProperty({
    description: 'Filing status',
    enum: ['ACTIVE', 'SUSPENDED', 'CANCELLED'],
    required: false,
  })
  @IsEnum(['ACTIVE', 'SUSPENDED', 'CANCELLED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Cancellation details reason context', required: false })
  @IsString()
  @IsOptional()
  cancellationReason?: string;

  @ApiProperty({ description: 'Suspension details reason context', required: false })
  @IsString()
  @IsOptional()
  suspensionReason?: string;
}
