import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { driverRoleType } from 'src/app/schema';

function toOptionalString(value: unknown): unknown {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) {
    const first = value[0];
    return first === undefined || first === null ? undefined : String(first);
  }
  return typeof value === 'string' ? value : String(value);
}

function toOptionalBoolean(value: unknown): unknown {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return value;
}


export class AddDriverDto {
  @IsOptional()
  @ApiProperty()
  operatorId: string;
  @IsString()
  @IsOptional()
  @ApiProperty()
  firstName: string;
  @IsOptional()
  @IsString()
  @ApiProperty()
  lastName: string;
  @IsOptional()
  @ApiProperty({ required: false, format: 'binary' })
  profilePic: string;
  @IsOptional()
  @ApiProperty()
  email: string;
  @ApiProperty()
  @IsOptional()
  phoneNumber: string;
  @IsOptional()
  @ApiProperty()
  pin: string;
  @IsOptional()
  @ApiProperty()
  gender: string;
  @IsOptional()
  @ApiProperty()
  state: string;
  @IsOptional()
  @ApiProperty()
  city: string;
  @IsOptional()
  @ApiProperty()
  pinCode: string;
  @IsOptional()
  @ApiProperty()
  address: string;
  @IsOptional()
  @ApiProperty({ default: 'ACTIVE' })
  status: string;
  @IsOptional()
  @IsEnum(driverRoleType)
  @ApiProperty({ 
    type: String,
    enum: driverRoleType,
    default: driverRoleType.AMBULANCE_DRIVER,
    description: 'Type of driver role',
    example: driverRoleType.AMBULANCE_DRIVER
  })
  driverType: driverRoleType;
}


export class UpdateDriverDto {
  @IsOptional()
  @ApiProperty({ required: false, example: 'ACTIVE' })
  status: string;
  @IsOptional()
  @ApiProperty({ required: false })
  operatorId: string;
  @IsString()
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  firstName: string;
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  lastName: string;
  @IsOptional()
  @ApiProperty({ required: false, format: 'binary' })
  profilePic: string;
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  email: string;
  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  phoneNumber: string;
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  state: string;
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  city: string;
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  pinCode: string;
  @IsOptional()
  @Transform(({ value }) => toOptionalString(value))
  @ApiProperty({ required: false })
  address: string;

  @IsOptional()
  @Transform(({ value }) => toOptionalBoolean(value))
  @IsBoolean()
  @ApiProperty({ required: false, type: Boolean, default: true })
  isOnDuty?: boolean;
}
export class paginatedDriverDto {
  
  @ApiProperty({ required: false, default: 1, minimum: 1 })
  pageNumber: number;


  @ApiProperty({ required: false, default: 10, minimum: 1 })
  pageSize: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  search: string;

  @IsOptional()
  @IsEnum(driverRoleType)
  @ApiProperty({ 
    type: String,
    enum: driverRoleType,
    required: false,
    description: 'Filter by driver type',
    example: driverRoleType.AMBULANCE_DRIVER
  })
  driverType?: driverRoleType;
}

export class UpdateDriverDutyStatusDto {
  @IsBoolean()
  @ApiProperty({ 
    type: Boolean, 
    required: true,
    description: 'Driver duty status',
    example: true
  })
  isOnDuty: boolean;
}
