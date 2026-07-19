import { IsString, IsNotEmpty, IsOptional, IsEmail, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateContactProfileDto {
  @ApiProperty({ description: 'Full Name of the contact' })
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @ApiProperty({ description: 'Designation / Role title' })
  @IsString()
  @IsNotEmpty()
  designation!: string;

  @ApiProperty({ description: 'Department Name', required: false })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiProperty({ description: 'Email address' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Primary Mobile number' })
  @IsString()
  @IsNotEmpty()
  mobile!: string;

  @ApiProperty({ description: 'Alternate Mobile number', required: false })
  @IsString()
  @IsOptional()
  alternateMobile?: string;

  @ApiProperty({ description: 'Office Landline Phone', required: false })
  @IsString()
  @IsOptional()
  officePhone?: string;

  @ApiProperty({
    description: 'Preferred Notification Channel',
    enum: ['EMAIL', 'SMS', 'WHATSAPP', 'PHONE'],
    required: false,
  })
  @IsEnum(['EMAIL', 'SMS', 'WHATSAPP', 'PHONE'])
  @IsOptional()
  preferredMethod?: string;

  @ApiProperty({ description: 'Birthday Date (ISO String)', required: false })
  @IsDateString()
  @IsOptional()
  birthday?: string;

  @ApiProperty({ description: 'Anniversary Date (ISO String)', required: false })
  @IsDateString()
  @IsOptional()
  anniversary?: string;

  @ApiProperty({ description: 'Admin Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateContactProfileDto {
  @ApiProperty({ description: 'Full Name of the contact', required: false })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ description: 'Designation', required: false })
  @IsString()
  @IsOptional()
  designation?: string;

  @ApiProperty({ description: 'Department Name', required: false })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiProperty({ description: 'Email address', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Primary Mobile number', required: false })
  @IsString()
  @IsOptional()
  mobile?: string;

  @ApiProperty({ description: 'Alternate Mobile number', required: false })
  @IsString()
  @IsOptional()
  alternateMobile?: string;

  @ApiProperty({ description: 'Office Landline Phone', required: false })
  @IsString()
  @IsOptional()
  officePhone?: string;

  @ApiProperty({
    description: 'Preferred Notification Channel',
    enum: ['EMAIL', 'SMS', 'WHATSAPP', 'PHONE'],
    required: false,
  })
  @IsEnum(['EMAIL', 'SMS', 'WHATSAPP', 'PHONE'])
  @IsOptional()
  preferredMethod?: string;

  @ApiProperty({ description: 'Birthday Date', required: false })
  @IsDateString()
  @IsOptional()
  birthday?: string;

  @ApiProperty({ description: 'Anniversary Date', required: false })
  @IsDateString()
  @IsOptional()
  anniversary?: string;

  @ApiProperty({ description: 'Status (ACTIVE / INACTIVE)', required: false })
  @IsEnum(['ACTIVE', 'INACTIVE'])
  @IsOptional()
  status?: string;

  @ApiProperty({ description: 'Notes', required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
