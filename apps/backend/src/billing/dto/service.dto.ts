import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBillingServiceDto {
  @ApiProperty({ description: 'Service Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Service Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'HSN/SAC Code', required: false })
  @IsString()
  @IsOptional()
  hsnSac?: string;

  @ApiProperty({ description: 'Default service rate price' })
  @IsNumber()
  @Min(0)
  defaultPrice!: number;

  @ApiProperty({ description: 'GST rate percentage', default: 18 })
  @IsNumber()
  @Min(0)
  taxRatePct!: number;
}

export class UpdateBillingServiceDto {
  @ApiProperty({ description: 'Service Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Service Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'HSN/SAC Code', required: false })
  @IsString()
  @IsOptional()
  hsnSac?: string;

  @ApiProperty({ description: 'Default service rate price', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  defaultPrice?: number;

  @ApiProperty({ description: 'GST rate percentage', required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  taxRatePct?: number;
}
