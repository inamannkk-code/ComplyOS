import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LinkContactClientDto {
  @ApiProperty({ description: 'Target Client Account UUID' })
  @IsString()
  @IsNotEmpty()
  clientId!: string;

  @ApiProperty({ description: 'Is primary point of contact', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;

  @ApiProperty({ description: 'Is billing point of contact', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isBilling?: boolean;

  @ApiProperty({ description: 'Is compliance point of contact', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isCompliance?: boolean;

  @ApiProperty({ description: 'Is authorized signatory', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isAuthorizedSignatory?: boolean;

  @ApiProperty({ description: 'Is escalation point of contact', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isEscalation?: boolean;
}

export class UpdateLinkDto {
  @ApiProperty({ description: 'Is primary point of contact', required: false })
  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;

  @ApiProperty({ description: 'Is billing point of contact', required: false })
  @IsBoolean()
  @IsOptional()
  isBilling?: boolean;

  @ApiProperty({ description: 'Is compliance point of contact', required: false })
  @IsBoolean()
  @IsOptional()
  isCompliance?: boolean;

  @ApiProperty({ description: 'Is authorized signatory', required: false })
  @IsBoolean()
  @IsOptional()
  isAuthorizedSignatory?: boolean;

  @ApiProperty({ description: 'Is escalation point of contact', required: false })
  @IsBoolean()
  @IsOptional()
  isEscalation?: boolean;
}
