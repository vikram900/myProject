import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsBoolean,
  IsArray,
  IsDateString,
  IsPhoneNumber,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateConsultationLeadDto {
  @ApiProperty({ example: '469' })
  @IsNotEmpty()
  doctor_id: number;

  @ApiProperty({ example: 'Dr. Jiwan Jain' })
  @IsString()
  @IsNotEmpty()
  doctor_name: string;

  @ApiProperty({ example: 'n.kumar@arkainformations.com' })
  @IsString()
  @IsNotEmpty()
  doctor_email: string;

  @ApiProperty({ example: '73635635353' })
  @IsOptional()
  doctor_phone: string;

  @ApiProperty({ example: 'Ravi Kumar' })
  @IsString()
  @IsNotEmpty()
  patient_name: string;

  @ApiProperty({ example: '9560316581' })
  @IsNotEmpty()
  patient_phone: string;

  @ApiProperty({ example: 'Male' })
  @IsString()
  @IsNotEmpty()
  patient_gender: string;

  @ApiProperty({ example: 34 })
  @IsNumber()
  @IsNotEmpty()
  patient_age: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsNotEmpty()
  is_self: boolean;

  @ApiProperty({ example: 'retail_clinics' })
  @IsString()
  @IsNotEmpty()
  consultation_type: string;

  @ApiProperty()
  @IsString()
 @IsOptional()
  center_manager: string;

  @ApiProperty({ example: '123' })
  @IsString()
  @IsOptional()
  location_id: string;

  @ApiProperty({ example: 'Docty Clinic, Madhapur' })
  @IsString()
  @IsOptional()
  location_title: string;

  @ApiProperty({ example: '3/224, VIP Hills, Jaihind Enclave, Madhapur, Hyderabad, Telangana 500081' })
  @IsString()
  @IsNotEmpty()
  location_address: string;

  @ApiProperty({ example: 336015 })
  @IsNumber()
  slot_id: number;

  @ApiProperty({ example: '2025-06-17T10:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  slot_start: string;

  @ApiProperty({ example: '2025-06-17T10:10:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  slot_end: string;

  @ApiProperty({ example: 'Fever and cough for 3 days' })
  @IsString()
  @IsNotEmpty()
  symptoms_text: string;

  @ApiProperty({ example: ['Fever', 'Cough'] })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  symptoms_tags: string[];

  @ApiProperty({ example: ['https://cdn.docty.in/uploads/reports/feb23/bloodtest1.jpg'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  uploaded_files: string[];

  @ApiProperty({ example: '66495ae78a231122a07cf88c' })
  @IsNotEmpty()
  user_id: number;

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
}

export class ConsultationLeadGetAll {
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

  @ApiProperty({ required: false, description: "Filter by doctor name", example: "Dr. John Doe", type: String })
  @IsOptional()
  @IsString()
  doctorname?: string;

  @ApiProperty({ required: false, description: "Filter by status", example: "Pending", type: String })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false, description: "Filter by date (matches slot_start date)", example: "2024-01-15", type: String })
  @IsOptional()
  @IsString()
  date?: string;
} 

export class UpdateConsultationLeadStatusDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  status: string; // 'Pending', 'Cancelled', 'Paid'
  @ApiProperty()
  @IsOptional()
  @IsString()
  booking_id?: string;
} 