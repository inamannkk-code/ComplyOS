import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ParticipantInvitationDto {
  @ApiProperty({ description: 'Participant Email Address' })
  @IsString()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Associated User UUID if inside system', required: false })
  @IsString()
  @IsOptional()
  userId?: string;
}

export class CreateCalendarEventDto {
  @ApiProperty({ description: 'Meeting or Event Title' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Descriptive content', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Start Date and Time (ISO format)' })
  @IsDateString()
  @IsNotEmpty()
  startTime!: string;

  @ApiProperty({ description: 'End Date and Time (ISO format)' })
  @IsDateString()
  @IsNotEmpty()
  endTime!: string;

  @ApiProperty({ description: 'Scheduling timezone context', default: 'Asia/Kolkata' })
  @IsString()
  @IsOptional()
  timeZone?: string;

  @ApiProperty({ description: 'Physical location or room name', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ description: 'Online meeting URL', required: false })
  @IsString()
  @IsOptional()
  meetingLink?: string;

  @ApiProperty({
    description: 'Event Type',
    enum: [
      'CLIENT_MEETING',
      'INTERNAL_MEETING',
      'AUDIT_MEETING',
      'GST_REVIEW',
      'TAX_REVIEW',
      'TRAINING',
      'LEAVE',
      'HOLIDAY',
      'REMINDER',
      'CUSTOM',
    ],
    default: 'CLIENT_MEETING',
  })
  @IsEnum([
    'CLIENT_MEETING',
    'INTERNAL_MEETING',
    'AUDIT_MEETING',
    'GST_REVIEW',
    'TAX_REVIEW',
    'TRAINING',
    'LEAVE',
    'HOLIDAY',
    'REMINDER',
    'CUSTOM',
  ])
  @IsOptional()
  type?: string;

  @ApiProperty({ description: 'Organizer User UUID', required: false })
  @IsString()
  @IsOptional()
  organizerId?: string;

  @ApiProperty({ description: 'Associated Client UUID', required: false })
  @IsString()
  @IsOptional()
  clientId?: string;

  @ApiProperty({ description: 'Associated Engagement UUID', required: false })
  @IsString()
  @IsOptional()
  engagementId?: string;

  @ApiProperty({ description: 'Associated Job UUID', required: false })
  @IsString()
  @IsOptional()
  jobId?: string;

  @ApiProperty({ description: 'Meeting Room Resource UUID if booking a room', required: false })
  @IsString()
  @IsOptional()
  roomId?: string;

  @ApiProperty({
    description: 'Array of participants / invitees',
    type: [ParticipantInvitationDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantInvitationDto)
  @IsOptional()
  participants?: ParticipantInvitationDto[];

  @ApiProperty({ description: 'Notes or agenda topics', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateCalendarEventDto {
  @ApiProperty({ description: 'Event Title', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ description: 'Description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Start Time', required: false })
  @IsDateString()
  @IsOptional()
  startTime?: string;

  @ApiProperty({ description: 'End Time', required: false })
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @ApiProperty({ description: 'Location', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ description: 'Online meeting URL', required: false })
  @IsString()
  @IsOptional()
  meetingLink?: string;

  @ApiProperty({
    description: 'Status description',
    enum: ['CONFIRMED', 'TENTATIVE', 'CANCELLED'],
    required: false,
  })
  @IsEnum(['CONFIRMED', 'TENTATIVE', 'CANCELLED'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Room Resource UUID booking', required: false })
  @IsString()
  @IsOptional()
  roomId?: string;

  @ApiProperty({ description: 'Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateInvitationStatusDto {
  @ApiProperty({
    description: 'Response status value',
    enum: ['ACCEPTED', 'DECLINED', 'TENTATIVE'],
  })
  @IsEnum(['ACCEPTED', 'DECLINED', 'TENTATIVE'])
  @IsNotEmpty()
  status!: string;
}
