import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDocumentDto {
  @ApiProperty({ description: 'File Name' })
  @IsString()
  @IsNotEmpty()
  fileName!: string;

  @ApiProperty({ description: 'Original File Name' })
  @IsString()
  @IsNotEmpty()
  originalName!: string;

  @ApiProperty({ description: 'Folder path directory', default: '/' })
  @IsString()
  @IsNotEmpty()
  folderPath!: string;

  @ApiProperty({ description: 'File Size in bytes' })
  @IsNumber()
  @IsNotEmpty()
  fileSizeBytes!: number;

  @ApiProperty({ description: 'MIME Type string' })
  @IsString()
  @IsNotEmpty()
  mimeType!: string;

  @ApiProperty({ description: 'AWS S3 file Key' })
  @IsString()
  @IsNotEmpty()
  s3Key!: string;

  @ApiProperty({ description: 'Client UUID link', required: false })
  @IsString()
  @IsOptional()
  clientId?: string;

  @ApiProperty({ description: 'Engagement UUID link', required: false })
  @IsString()
  @IsOptional()
  engagementId?: string;

  @ApiProperty({ description: 'Module source descriptor', required: false })
  @IsString()
  @IsOptional()
  moduleName?: string;

  @ApiProperty({ description: 'Document Category', required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ description: 'Tags list array', type: [String], required: false })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiProperty({ description: 'Expiry Date (ISO Date string)', required: false })
  @IsDateString()
  @IsOptional()
  expiryDate?: string;

  @ApiProperty({ description: 'Target folder UUID link', required: false })
  @IsString()
  @IsOptional()
  folderId?: string;
}

export class UpdateDocumentDto {
  @ApiProperty({
    description: 'Document status',
    enum: ['DRAFT', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'ARCHIVED'],
    required: false,
  })
  @IsEnum(['DRAFT', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'ARCHIVED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Comments context', required: false })
  @IsString()
  @IsOptional()
  comments?: string;

  @ApiProperty({ description: 'Reviewer user UUID', required: false })
  @IsString()
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Approver user UUID', required: false })
  @IsString()
  @IsOptional()
  approverId?: string;

  @ApiProperty({ description: 'Is Starred flag status', required: false })
  @IsOptional()
  isStarred?: boolean;

  @ApiProperty({ description: 'Is Favorite flag status', required: false })
  @IsOptional()
  isFavorite?: boolean;
}

export class CreateFolderDto {
  @ApiProperty({ description: 'Folder name description' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Parent folder UUID link', required: false })
  @IsString()
  @IsOptional()
  parentId?: string;
}
