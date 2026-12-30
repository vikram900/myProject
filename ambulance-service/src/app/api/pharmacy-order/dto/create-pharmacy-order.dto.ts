import {
  IsArray,
  IsString,
  IsNumber,
  IsEnum,
  IsDateString,
  IsOptional,
  ValidateNested,
  ArrayMinSize,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export enum PaymentMode {
  UPI = 'upi',
  CASH = 'cash',
  CARD = 'card',
  WALLET = 'wallet',
  NET_BANKING = 'net-banking',
}

export enum DeliveryMode {
  HOME_DELIVERY = 'home-delivery',
  PICKUP = 'pickup',
}

export class MedicineDto {
  @ApiProperty({ required: false, description: 'Medicine ID (optional)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ description: 'Medicine name' })
  @IsString()
  name: string;

  @ApiProperty({ required: false, description: 'Batch number (optional)' })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiProperty({ description: 'Maximum Retail Price' })
  @IsNumber()
  @Min(0)
  mrp: number;

  @ApiProperty({ description: 'Discount percentage', default: 0 })
  @IsNumber()
  @Min(0)
  discount: number;

  @ApiProperty({ description: 'GST percentage' })
  @IsNumber()
  @Min(0)
  gst: number;

  @ApiProperty({ description: 'Quantity' })
  @IsNumber()
  @Min(1)
  quantity: number;

}

export class CreatePharmacyOrderDto {
  @ApiProperty({ description: 'Clinic ID' })
  @IsString()
  clinicId: string;

  @ApiProperty({ description: 'Location ID' })
  @IsString()
  locationId: string;

  @ApiProperty({ description: 'Billing category', default: 'Pharmacy' })
  @IsString()
  billingCategory: string;

  @ApiProperty({ description: 'Customer name' })
  @IsString()
  customerName: string;

  @ApiProperty({ description: 'Customer phone number' })
  @IsString()
  phone: string;

  @ApiProperty({ description: 'Order date (ISO date string)' })
  @IsDateString()
  date: string;

  @ApiProperty({ enum: PaymentMode, description: 'Payment mode' })
  @IsEnum(PaymentMode)
  paymentMode: PaymentMode;

  @ApiProperty({ enum: DeliveryMode, description: 'Delivery mode' })
  @IsEnum(DeliveryMode)
  deliveryMode: DeliveryMode;

  @ApiProperty({ type: [MedicineDto], description: 'Array of medicines' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MedicineDto)
  medicines: MedicineDto[];
}
