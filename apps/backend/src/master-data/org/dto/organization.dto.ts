import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrganizationDto {
  @ApiProperty({ description: 'Legal name of the organization' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Company Identification Number (CIN)', required: false })
  @IsString()
  @IsOptional()
  cin?: string;

  @ApiProperty({ description: 'Permanent Account Number (PAN)', required: false })
  @IsString()
  @IsOptional()
  pan?: string;

  @ApiProperty({ description: 'GST Registration details', required: false })
  @IsString()
  @IsOptional()
  gstin?: string;
}
