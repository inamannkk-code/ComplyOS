import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTdsDeductorDto {
  @ApiProperty({ description: 'Indian Tax Deduction and Collection Account Number (TAN)' })
  @IsString()
  @IsNotEmpty()
  tan!: string;

  @ApiProperty({ description: 'Indian Permanent Account Number (PAN)' })
  @IsString()
  @IsNotEmpty()
  pan!: string;

  @ApiProperty({ description: 'Corporate Deductor Name' })
  @IsString()
  @IsNotEmpty()
  deductorName!: string;

  @ApiProperty({ description: 'Client UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({
    description: 'Deductor Entity Category type',
    enum: ['INDIVIDUAL', 'HUF', 'COMPANY', 'FIRM', 'LLP', 'COOPERATIVE', 'GOVERNMENT', 'OTHER'],
  })
  @IsEnum(['INDIVIDUAL', 'HUF', 'COMPANY', 'FIRM', 'LLP', 'COOPERATIVE', 'GOVERNMENT', 'OTHER'])
  deductorType!: string;

  @ApiProperty({ description: 'Deductor Address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Jurisdiction name', required: false })
  @IsString()
  @IsOptional()
  jurisdiction?: string;

  @ApiProperty({ description: 'Responsible Person designation', required: false })
  @IsString()
  @IsOptional()
  responsiblePerson?: string;

  @ApiProperty({ description: 'Contact Details context', required: false })
  @IsString()
  @IsOptional()
  contactDetails?: string;
}

export class UpdateTdsDeductorDto {
  @ApiProperty({ description: 'Responsible Person designation', required: false })
  @IsString()
  @IsOptional()
  responsiblePerson?: string;

  @ApiProperty({ description: 'Contact Details context', required: false })
  @IsString()
  @IsOptional()
  contactDetails?: string;

  @ApiProperty({ description: 'Address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Status description', enum: ['ACTIVE', 'INACTIVE'], required: false })
  @IsEnum(['ACTIVE', 'INACTIVE'])
  @IsOptional()
  status?: string;
}
