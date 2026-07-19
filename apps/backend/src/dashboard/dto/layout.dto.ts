import { IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SaveLayoutDto {
  @ApiProperty({ description: 'JSON object storing positions and sizes of widgets' })
  @IsObject()
  @IsNotEmpty()
  layout!: Record<string, any>;
}
