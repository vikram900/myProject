import { IsNotEmpty, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DoctorStatus } from 'src/app/schema';

export class DoctorRequestDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  doctor_id: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  ambulance_booking_id: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  request_id: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ enum: DoctorStatus })
  status: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  doctor_phone: string;
}