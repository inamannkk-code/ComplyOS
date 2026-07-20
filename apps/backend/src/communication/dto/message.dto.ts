import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiProperty({ description: 'Client UUID link', required: false })
  @IsString()
  @IsOptional()
  clientId?: string;

  @ApiProperty({ description: 'Subject description', required: false })
  @IsString()
  @IsOptional()
  subject?: string;
}

export class CreateMessageDto {
  @ApiProperty({ description: 'Conversation UUID link' })
  @IsString()
  @IsNotEmpty()
  conversationId!: string;

  @ApiProperty({
    description: 'Sender email, required for outbound or email channel',
    required: false,
  })
  @IsString()
  @IsOptional()
  senderEmail?: string;

  @ApiProperty({ description: 'Recipient email, required for email channel', required: false })
  @IsString()
  @IsOptional()
  recipientEmail?: string;

  @ApiProperty({ description: 'Messaging channel', enum: ['EMAIL', 'SMS', 'WHATSAPP', 'PORTAL'] })
  @IsEnum(['EMAIL', 'SMS', 'WHATSAPP', 'PORTAL'])
  channel!: string;

  @ApiProperty({ description: 'Message body text' })
  @IsString()
  @IsNotEmpty()
  body!: string;

  @ApiProperty({ description: 'Direction', enum: ['INBOUND', 'OUTBOUND'] })
  @IsEnum(['INBOUND', 'OUTBOUND'])
  direction!: string;
}

export class CreateTemplateDto {
  @ApiProperty({ description: 'Template Name' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Channel type', enum: ['EMAIL', 'SMS', 'WHATSAPP'] })
  @IsEnum(['EMAIL', 'SMS', 'WHATSAPP'])
  type!: string;

  @ApiProperty({ description: 'Subject for email template', required: false })
  @IsString()
  @IsOptional()
  subject?: string;

  @ApiProperty({ description: 'Body content' })
  @IsString()
  @IsNotEmpty()
  body!: string;

  @ApiProperty({ description: 'List of template variable names', type: [String], required: false })
  @IsArray()
  @IsOptional()
  variables?: string[];
}
