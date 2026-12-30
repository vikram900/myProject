import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsInt,
} from 'class-validator';

export class CreateAmbulanceRequestDto {
  @ApiProperty({
    example: 'arjun',
    description: 'Name of the requester or patient',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: '9876543780',
    description: 'Phone number of the requester',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    example: '469',
    description: 'Doctor ID from Docty Service',
  })
  @IsString()
  @IsNotEmpty()
  doctor_id: string;

  @ApiProperty({
    example: '346864323',
    description: 'Doctor phone number',
  })
  @IsString()
  @IsNotEmpty()
  doctor_phone: string;

  @ApiProperty({
    example: 'JN124',
    description: 'Ambulance booking ID',
  })
  @IsString()
  @IsNotEmpty()
  ambulance_booking_id: string;

  @ApiProperty({
    example: 0,
    description: 'Request status (e.g., 0 for pending)',
  })
  @IsInt()
  status: number;

  @ApiProperty({
    example: '2025-05-03T10:00:00Z',
    description: 'Timestamp of the request in ISO format',
  })
  @IsDateString()
  request_at: string;

  @ApiProperty({
    example: 'Emergency transport required',
    description: 'Reason for requesting the ambulance',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiProperty({
    description: 'user id',
  })
  @IsString()
  user_id: string;
  @ApiProperty()
  @IsString()
  fcmToken:string
}

export class AmbulanceRequestCreateDto {
  @ApiProperty({ type: [CreateAmbulanceRequestDto] })
  payload: CreateAmbulanceRequestDto[];
}

export class AmbulanceRequestGetAll {
  @ApiProperty({ required: true })
  pageSize: number;

  @ApiProperty({ required: true })
  pageNumber: number;

  @ApiProperty({ required: false })
  search: string;
}

export class DoctorResponseDto {
 

  @ApiProperty({
    example: 'AB124',
    description: 'Ambulance booking ID',
  })
  @IsString()
  @IsNotEmpty()
  ambulance_booking_id: string;

  @ApiProperty({
    example: 'accepted',
    description: 'Status of the request',
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({
    example: 469,
    description: 'Doctor ID',
  })
  @IsString()
  @IsNotEmpty()
  doctor_id: string;

}

export class DoctorFcmDto {
  
  
  @ApiProperty({type:[String]})
  userId: string[];
}
