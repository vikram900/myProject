import { IsNotEmpty, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BookingStatus } from 'src/app/schema';

export class BookingStatusDto {
 
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ enum: BookingStatus })
  status: string;

  
}