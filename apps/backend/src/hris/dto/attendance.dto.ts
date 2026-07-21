import { IsNotEmpty, IsArray, IsUUID, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MarkAttendanceDto {
  @ApiProperty({ example: ['8c5a4d52-0621-41f8-91b9-e083d807db0c'] })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsNotEmpty()
  employeeIds!: string[];

  @ApiProperty({ example: '2026-07-21' })
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiProperty({ example: 'PRESENT', enum: ['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'] })
  @IsEnum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE'])
  @IsNotEmpty()
  status!: string;
}
