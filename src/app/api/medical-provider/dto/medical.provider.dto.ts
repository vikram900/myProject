import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsIn, IsOptional } from 'class-validator';

export enum GenderDto {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum ProviderStatusDto {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export class CreateMedicalProviderDto {


  @ApiProperty({ example: 'Dr. John Doe', required: false })
  @IsOptional()
  @IsString()
  full_name?: string;


  @ApiProperty({ enum: GenderDto })
  @IsIn([GenderDto.MALE, GenderDto.FEMALE, GenderDto.OTHER])
  gender: GenderDto;

  @ApiProperty({ example: 'type123' })
  @IsString()
  provider_type_id: string;


  @ApiProperty({ example: '134359', required: true })
  @IsOptional()
  @IsString()
  licence?: string;

  @ApiProperty({ example: 'Docty@123', required: true })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({ example: 'MBBS', required: false })
  @IsOptional()
  @IsString()
  qualification?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  experience_years?: number;


  @ApiProperty({ example: 'English, Hindi', required: false })
  @IsOptional()
  @IsString()
  languages?: string;

  @ApiProperty({ example: 'Cardiology', required: false })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiProperty({ example: 'Experienced cardiologist', required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ example: 'https://example.com/photo.jpg', required: false })
  @IsOptional()
  @IsString()
  photo_url?: string;

  @ApiProperty({ example: '+911234567890', required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ example: 'doctor@example.com', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ example: 'City Clinic', required: false })
  @IsOptional()
  @IsString()
  clinic_name?: string;

  @ApiProperty({ example: 'Hyderabad', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ enum: ProviderStatusDto, required: false, default: ProviderStatusDto.ACTIVE })
  @IsOptional()
  @IsIn([ProviderStatusDto.ACTIVE, ProviderStatusDto.INACTIVE])
  status?: ProviderStatusDto;

}

export class UpdateMedicalProviderDto {


  @ApiProperty({ example: 'Dr. John Doe', required: false })
  @IsOptional()
  @IsString()
  full_name?: string;


  @ApiProperty({ enum: GenderDto })
  @IsIn([GenderDto.MALE, GenderDto.FEMALE, GenderDto.OTHER])
  gender: GenderDto;

  @ApiProperty({ example: 'type123' })
  @IsString()
  @IsOptional()
  provider_type_id: string;

  @ApiProperty({ example: 'MBBS', required: false })
  @IsOptional()
  @IsString()
  qualification?: string;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  experience_years?: number;


  @ApiProperty({ example: 'English, Hindi', required: false })
  @IsOptional()
  @IsString()
  languages?: string;

  @ApiProperty({ example: 'Cardiology', required: false })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiProperty({ example: 'Experienced cardiologist', required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ example: 'https://example.com/photo.jpg', required: false })
  @IsOptional()
  @IsString()
  photo_url?: string;

  @ApiProperty({ example: '+911234567890', required: false })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({ example: 'doctor@example.com', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ example: 'City Clinic', required: false })
  @IsOptional()
  @IsString()
  clinic_name?: string;

  @ApiProperty({ example: 'Hyderabad', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ enum: ProviderStatusDto, required: false, default: ProviderStatusDto.ACTIVE })
  @IsOptional()
  @IsIn([ProviderStatusDto.ACTIVE, ProviderStatusDto.INACTIVE])
  status?: ProviderStatusDto;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  isDeleted?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  createdOn?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  modifiedOn?: Date;
}