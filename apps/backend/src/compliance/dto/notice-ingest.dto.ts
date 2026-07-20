import { IsNotEmpty, IsString, IsUUID, IsDateString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class NoticeIngestDto {
  @ApiProperty({ example: '8c5a4d52-0621-41f8-91b9-e083d807db0c' })
  @IsUUID()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({ example: 'NOT-2026-0988' })
  @IsString()
  @IsNotEmpty()
  noticeNumber!: string;

  @ApiProperty({ example: '2026-07-21T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  issuedDate!: string;

  @ApiProperty({ example: '2026-08-21T00:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  responseDueDate!: string;

  @ApiProperty({ example: 'HIGH', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  @IsNotEmpty()
  severity!: string;

  @ApiProperty({
    example: 'Show cause notice regarding mismatched GSTR-1 vs 3B filings.',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}
