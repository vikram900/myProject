import { IsOptional, IsString, IsArray, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BookingStatus } from 'src/app/schema';

export class CreateBookingDto {
  // @IsOptional()
  // @IsString()
  // @ApiProperty({ required: false })
  // id?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  app_id?: string;

  @IsOptional()
  @IsArray()
  @ApiProperty({ required: false })
  customer?: any[];

  @IsOptional()
  @ApiProperty({ required: false })
  contactDetails?: any;

  @ApiProperty()
  @IsOptional()
  operatorId: string;

  @IsOptional()
  @ApiProperty()
  driverId: string;

  @IsOptional()
  @IsArray()
  @ApiProperty({ required: false })
  pickup?: any[];

  @IsOptional()
  @IsArray()
  @ApiProperty({ required: false })
  drop?: any[];

  @IsOptional()
  @ApiProperty({ required: false })
  vehicleId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  call_room?: string;

  @IsOptional()
  @IsEnum(BookingStatus)
  @ApiProperty({ required: false, enum: BookingStatus })
  status?: BookingStatus;

  @IsOptional()
  @ApiProperty({ required: false })
  location?: string;

  @IsOptional()
  @ApiProperty({ required: false })
  price?: string;
  @IsOptional()
  @ApiProperty({ required: false })
  minbilled:string;
  @IsOptional()
  @ApiProperty({ required: false })
  invoice?: string;
  @IsString()
  @IsOptional()
  @ApiProperty({ required: false })
  totalDistance?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  Feedback?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  booking_remark?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  emergency_level?: string;

  @IsOptional()
  @IsArray()
  @ApiProperty({ required: false })
  booking_snaps?: any[];

  @IsOptional()
  @IsArray()
  @ApiProperty({ required: false })
  timeline?: any[];

  @IsOptional()
  @ApiProperty({ required: false })
  createdAt?: Date;

  @IsOptional()
  @ApiProperty({ required: false })
  updatedAt?: Date;
}