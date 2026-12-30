import { IsNotEmpty, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DoctorStatus } from 'src/app/schema';

export class VideoCallNotifyDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  bookingId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  organizerId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  organizerRole: string;


}