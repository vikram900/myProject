import { IsString, IsNumber, IsBoolean, IsObject, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDentalBookingDto {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  doctor_id: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  doctor_name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  doctor_phone: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  clinic_name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  clinic_location_id: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  user_id: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  service_name: string;

  @ApiProperty({ required: true })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  treatment: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  time: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  problem_description: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  branch: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: true })
  @IsNumber()
  @IsNotEmpty()
  age: number;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  gender: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  payment_mode: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ required: true })
  @IsBoolean()
  @IsNotEmpty()
  verified: boolean;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  booking_source: string;
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  center_manager: string;
  @ApiProperty({ required: true })
  @IsObject()
  @IsNotEmpty()
  device_info: {
    browser: string;
    referer: string;
  };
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

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  generate_token?: boolean;
} 

export class UpdateDentalBookingStatusDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  status: string; // 'Pending', 'Cancelled', 'Paid'
  
  @ApiProperty()
  @IsOptional()
  @IsString()
  booking_id?: string;
  
} 