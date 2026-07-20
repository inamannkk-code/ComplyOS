import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SaveLayoutDto {
  @ApiProperty({ description: 'JSON object or array storing positions and sizes of widgets' })
  @IsNotEmpty()
  layout!: any;
}
