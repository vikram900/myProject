import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsNumber, IsDateString } from 'class-validator';

export enum BookingModeDto {
  ONLINE = 'Online',
  OFFLINE = 'Offline',
  HOMEVISIT = 'Home Visit',
}

export enum PaymentStatusDto {
  PENDING = 'Pending',
  PAID = 'Paid',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
}

export enum ServiceBookingStatus {
  CONFIRMED = 'Confirmed',
  CANCELLED = 'Cancelled',
  COMPLETED = 'Completed',
  NOSHOW = 'No-show',
}

export class CreateServiceBookingDto {
  @ApiProperty({ required: true })
  @IsString()
  service_id: string;

  @ApiProperty({ required: true })
  @IsString()
  provider_id: string;

  @ApiProperty({ required: true })
  @IsString()
  user_id: string;

  @ApiProperty({ enum: BookingModeDto })
  @IsEnum(BookingModeDto)
  booking_mode: BookingModeDto;

  @ApiProperty({ description: 'Format: YYYY-MM-DD' })
  @IsDateString()
  booking_date: string;

  @ApiProperty({ description: 'Format: HH:mm (e.g., 14:30)' })
  @IsString()
  booking_time: string;

  @ApiProperty()
  price_paid: number;

  @ApiProperty()
  @IsString()
  currency: string;

  @ApiProperty({ enum: PaymentStatusDto })
  @IsEnum(PaymentStatusDto)
  payment_status: PaymentStatusDto;

  @ApiProperty({ enum: ServiceBookingStatus })
  @IsEnum(ServiceBookingStatus)
  booking_status: ServiceBookingStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transaction_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Upload file',
  })
  @IsOptional()
  file: any;
}

export class UpdateServiceBookingDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  service_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  provider_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  user_id?: string;

  @ApiProperty({ enum: BookingModeDto, required: false })
  @IsOptional()
  @IsEnum(BookingModeDto)
  booking_mode?: BookingModeDto;

  @ApiProperty({ description: 'Format: YYYY-MM-DD', required: false })
  @IsOptional()
//   @IsDateString()
  booking_date?: string;

  @ApiProperty({ description: 'Format: HH:mm (e.g., 14:30)', required: false })
  @IsOptional()
  @IsString()
  booking_time?: string;

  @ApiProperty({ required: false })
  @IsOptional()
//   @IsNumber()
  price_paid?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ enum: PaymentStatusDto, required: false })
  @IsOptional()
//   @IsEnum(PaymentStatusDto)
  payment_status?: PaymentStatusDto;

  @ApiProperty({ enum: ServiceBookingStatus, required: false })
  @IsOptional()
//   @IsEnum(BookingStatusDto)
  booking_status?: ServiceBookingStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transaction_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Upload file',
  })
  @IsOptional()
  file?: any;
}


export class paginatedDataDto {
    @ApiProperty({ required: false })
    page_number: number;
  
    @ApiProperty({ required: false })
    page_size: number;
  
    @ApiProperty({ required: false })
    search: string;
  }

  export class UpdateBookingStatusDto {
    @ApiProperty({ enum: ServiceBookingStatus })
    @IsEnum(ServiceBookingStatus)
    booking_status: ServiceBookingStatus;
  }