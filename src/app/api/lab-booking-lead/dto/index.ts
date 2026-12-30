import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  IsPhoneNumber,
  IsDateString,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

enum SampleMode {
  AtLab = 'at_lab',
  HomePickup = 'home_pickup',
}

export class CreateTestBookingDto {
  @ApiProperty({ example: 'Complete Hemogram Test' })
  @IsString()
  @IsOptional()
  test_name: string;

  @ApiProperty({ example: 400 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 'Hyderabad' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  center_manager : string;

  @ApiProperty({ example: '25379' })
  @IsString()
  @IsNotEmpty()
  lab_id: string;

  @ApiProperty({ example: '332' })
  @IsString()
  @IsNotEmpty()
  branch_id: string;

  @ApiProperty({ example: 'Arjun Kumar' })
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  @IsOptional()
  patient_id: string;

  @ApiProperty({ example: '9876543210' })
  @IsPhoneNumber('IN')
  phone: string;

  @ApiProperty({ example: '2025-06-19' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: '13:30' })
  @Matches(/^([0-1]\d|2[0-3]):([0-5]\d)$/)
  slot: string;

  @ApiProperty({ enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 36 })
  @IsNumber()
  age: number;

  @ApiProperty({ enum: SampleMode })
  @IsEnum(SampleMode)
  sample_mode: SampleMode;

  @ApiProperty({ example: '', required: false })
  @IsOptional()
  @IsString()
  pickup_address?: string;
  

  @ApiProperty({ example: 'Prefer morning collection', required: false })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiProperty({ enum: ['Pending', 'Cancelled', 'Paid'], required: false, default: 'Pending' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  booking_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  paidAt?: Date;
  @ApiProperty({ required: false,default:false })
  @IsOptional()
  generate_token?: boolean;
}

export class TestBookingGetAll {
  @ApiProperty({ required: false, description: "Number of items per page", example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageSize?: number;

  @ApiProperty({ required: false, description: "Page number (1-based)", example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageNumber?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: "Filter by name", example: "Arjun Kumar", type: String })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false, description: "Filter by date", example: "2024-01-15", type: String })
  @IsOptional()
  @IsString()
  date?: string;

  @ApiProperty({ required: false, description: "Filter by status", example: "Pending", type: String })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false, description: "Filter by booking_id", example: "BK123456", type: String })
  @IsOptional()
  @IsString()
  booking_id?: string;
}

export class UpdateTestBookingStatusDto {
  @ApiProperty({ enum: ['Pending', 'Cancelled', 'Paid'] })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({ required: false, description: 'Booking ID, required if status is Paid' })
  @IsOptional()
  @IsString()
  booking_id?: string;
}