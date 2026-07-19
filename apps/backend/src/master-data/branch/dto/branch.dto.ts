import { IsString, IsNotEmpty, IsOptional, IsEmail, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBranchDto {
  @ApiProperty({ description: 'Branch Office Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Unique Code for Branch' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Physical address of the branch office' })
  @IsString()
  @IsNotEmpty()
  address!: string;

  @ApiProperty({ description: 'Contact Phone Number', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Contact Email Address', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;
}

export class UpdateBranchDto {
  @ApiProperty({ description: 'Branch Office Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Physical address of the branch office', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Contact Phone Number', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Contact Email Address', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'Status of office branch',
    enum: ['ACTIVE', 'INACTIVE'],
    required: false,
  })
  @IsEnum(['ACTIVE', 'INACTIVE'])
  @IsOptional()
  status?: string;
}
