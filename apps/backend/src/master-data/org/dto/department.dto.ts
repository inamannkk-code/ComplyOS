import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({ description: 'Department Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Unique Department Code' })
  @IsString()
  @IsNotEmpty()
  code!: string;
}

export class UpdateDepartmentDto {
  @ApiProperty({ description: 'Department Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;
}
