import { IsArray, IsDateString, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, ValidateNested, IsEnum, ArrayMinSize, Validate, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class PickupDto {
  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiProperty()
  @IsString()
  time: string;

  @ApiProperty()
  @IsString()
  address: string;

  @ApiProperty()
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @IsNumber()
  longitude: number;

  @ApiProperty()
  @IsString()
  handling_person: string;

  @ApiProperty()
  @IsString()
  handling_person_phone: string;
}

class DropDto {
  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiProperty()
  @IsString()
  time: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  address: string;

  @ApiProperty()
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @IsNumber()
  longitude: number;

  @ApiProperty()
  @IsString()
  phone: string;
}

class VehicleDto {
  @ApiProperty()
  @IsString()
  bike_type: string;
  @ApiProperty({ required: false, default: "" })
  @IsString()
  bike_number: string;
}

class RiderDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;
  @ApiProperty({ required: false, default: "" })
  @IsString()
  @IsOptional()
  photo?: string;
}

export enum OrderCategoryEnum {
  Pharmacy = 'Pharmacy',
  StaffCommute = 'Staff Commute',
  NurseTransfer = 'Nurse Transfer',
  SampleCollections = 'Sample Collections',
}

export class CreateDeliveryOrderDto {


  @ApiProperty()
  @IsString()
  order_id: string;

  @ApiProperty()
  @IsString()
  client_id: string;

  @ApiProperty()
  @IsString()
  client_name: string;

  @ApiProperty()
  @IsNumber()
  order_value: number;

  @ApiProperty()
  @IsDateString()
  order_date: string;

  @ApiProperty({ enum: OrderCategoryEnum })
  @IsEnum(OrderCategoryEnum)
  order_category: OrderCategoryEnum;

  @ApiProperty({ type: [PickupDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one pickup location is required' })
  @ValidateNested({ each: true })
  @Type(() => PickupDto)
  pickup: PickupDto[];

  @ApiProperty({ type: [DropDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one drop location is required' })
  @ValidateNested({ each: true })
  @Type(() => DropDto)
  drop: DropDto[];

  @ApiProperty({ type: [VehicleDto], required: false, nullable: true })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VehicleDto)
  @IsOptional()
  vehicle?: VehicleDto[] | null;

  @ApiProperty({ type: [RiderDto], required: false, nullable: true })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RiderDto)
  @IsOptional()
  rider?: RiderDto[] | null;

  @ApiProperty({ default: 'pending' })
  @IsString()
  @IsOptional()
  status?: string;
}


export class AcceptOrderDto {
  @ApiProperty()
  @IsString()
  driverId: string;

  @ApiProperty()
  @IsString()
  orderId: string;
}

export class RejectOrderDto {
  @ApiProperty()
  @IsString()
  driverId: string;

  @ApiProperty()
  @IsString()
  orderId: string;
}

export class StartRiderDto {
  @ApiProperty()
  @IsString()
  orderId: string
}

export class EndRideDto {
   @ApiProperty()
  @IsString()
  orderId: string
}

export class RiderResponseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  order_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  rider_id: string;

  @ApiProperty({ enum: ['accepted', 'rejected'] })
  @IsString()
  @IsEnum(['accepted', 'rejected'])
  response: 'accepted' | 'rejected';
}

export class ReachedAtDeliveryLocationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;
}

export class VerifyDeliveryOtpDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class MarkPickupDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ type: Object, required: false, description: 'CheckList object with any fields' })
  @IsObject()
  @IsOptional()
  checkList?: Record<string, any>;
}