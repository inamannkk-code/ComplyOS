import {
  IsNotEmpty,
  IsString,
  IsArray,
  IsUUID,
  IsDateString,
  IsNumber,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class InvoiceItemDto {
  @ApiProperty({ example: 'GST Filing Fees' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  quantity!: number;

  @ApiProperty({ example: 5000 })
  @IsNumber()
  @IsNotEmpty()
  unitPrice!: number;

  @ApiProperty({ example: 18 })
  @IsNumber()
  @IsNotEmpty()
  taxRatePct!: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: '8c5a4d52-0621-41f8-91b9-e083d807db0c' })
  @IsUUID('4')
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({ example: '2026-08-15' })
  @IsDateString()
  @IsNotEmpty()
  dueDate!: string;

  @ApiProperty({ type: [InvoiceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items!: InvoiceItemDto[];
}
