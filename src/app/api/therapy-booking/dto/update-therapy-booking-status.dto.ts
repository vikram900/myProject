import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateTherapyBookingStatusDto {
  @ApiProperty({ enum: ['Pending', 'Cancelled', 'Paid'] })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({ required: false, description: 'Booking ID, required if status is Paid' })
  @IsOptional()
  @IsString()
  booking_id?: string;
} 