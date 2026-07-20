import { IsNotEmpty, IsString, IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BulkStatusUpdateDto {
  @ApiProperty({ example: ['8c5a4d52-0621-41f8-91b9-e083d807db0c'] })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsNotEmpty()
  taskIds!: string[];

  @ApiProperty({ example: 'REVIEW_READY' })
  @IsString()
  @IsNotEmpty()
  status!: string;
}
