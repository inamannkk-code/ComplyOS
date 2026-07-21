import { IsString, IsOptional, IsNumber, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateEmployeeDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  designation?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  hourlyBillingRate?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  panNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  aadhaarHash?: string;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  bankAccountDetails?: any;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  ctc?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
