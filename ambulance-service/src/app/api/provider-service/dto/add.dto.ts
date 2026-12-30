import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsBoolean,
} from 'class-validator';

export enum SERVICE_MODE_DTO {
  ONLINE = 'Online',
  OFFLINE = 'Offline',
  HOMEVISIT = 'Home Visit',
}

export enum PRICETYPE_DTO {
  ONETIME = 'One-time',
  RENTAL = 'Rental',
  SUBSCRIPTION = 'Subscription',
}

export enum SStatusDto {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum RESOURCETYPE {
  FILE = 'file',
  URL = 'url',
}

export class CreateProviderServiceDto {


    @ApiProperty({ example: 'yoga-session' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ example: '001' })
  @IsOptional()
  @IsString()
  providerId?: string;


  @ApiProperty({ example: 'Yoga Session' })
  @IsString()
  service_name: string;

  @ApiProperty({ example: 45 })
  @IsOptional()
  duration_minutes?: number;

  @ApiProperty({ enum: SERVICE_MODE_DTO, example: SERVICE_MODE_DTO.ONLINE })
  @IsEnum(SERVICE_MODE_DTO)
  service_mode: SERVICE_MODE_DTO;

  @ApiProperty({ enum: PRICETYPE_DTO, example: PRICETYPE_DTO.ONETIME })
  @IsEnum(PRICETYPE_DTO)
  price_type: PRICETYPE_DTO;

  @ApiProperty({ example: 500 })
  @IsOptional()
  price?: number;

  @ApiProperty({ example: 450 })
  @IsOptional()
  discount_price?: number;

  @ApiProperty({ example: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ example: '7 days' })
  @IsOptional()
  @IsString()
  rental_period?: string;

  @ApiProperty({ example: 'Monthly' })
  @IsOptional()
  
  subscription_period?: string;

  @ApiProperty({ example: 3 })
  @IsOptional()
  subscription_duration_months?: number;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: true,
    description: 'Media file to upload',
  })
  thumbnail: any;


  @ApiProperty({ example: 'https://example.com/overview.mp4' })
  @IsOptional()
  @IsString()
  video_overview?: string;

  @ApiProperty({ enum: SStatusDto, default: SStatusDto.ACTIVE })
  @IsOptional()
  @IsEnum(SStatusDto)
  status?: SStatusDto;

  

}

export class UpdateProviderServiceDto {

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  service_name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  duration_minutes?: number;

  @ApiProperty({ enum: SERVICE_MODE_DTO, required: false })
  @IsEnum(SERVICE_MODE_DTO)
  @IsOptional()
  service_mode?: SERVICE_MODE_DTO;

  @ApiProperty({ enum: PRICETYPE_DTO, required: false })
  @IsEnum(PRICETYPE_DTO)
  @IsOptional()
  price_type?: PRICETYPE_DTO;

  @ApiProperty({ required: false })
  @IsOptional()
  price?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  discount_price?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  rental_period?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  subscription_period?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  subscription_duration_months?: number;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Media file to upload',
    required: false,
  })
  @IsOptional()
  thumbnail?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  video_overview?: string;

  @ApiProperty({ enum: SStatusDto, required: false })
  @IsOptional()
  @IsEnum(SStatusDto)
  status?: SStatusDto;
}

export class paginatedDataDto {
  @ApiProperty({ required: false })
  page_number: number;

  @ApiProperty({ required: false })
  page_size: number;

  @ApiProperty({ required: false })
  search: string;
}

// export class CreateServiceGuideDto {


// @ApiProperty({ example: '001' })
// @IsOptional()
// @IsString()
// providerServiceId?: string;


// @ApiProperty({ example: 'Yoga Session' })
// @IsString()
// resource_description: string;


// @ApiProperty({
//   type: 'string',
//   format: 'binary',
//   required: false,
//   description: 'Media file to upload',
// })
// @IsOptional()
// resource_url: any;


// @ApiProperty({ enum: RESOURCETYPE, default: RESOURCETYPE.URL })
// @IsOptional()
// @IsEnum(RESOURCETYPE)
// resource_type?: RESOURCETYPE;



// }

export class CreateServiceGuideDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  providerServiceId?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  resource_description: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Upload file if resource_type is FILE',
  })
  @IsOptional()
  resource_url: any;

  @ApiProperty({ enum: RESOURCETYPE, default: RESOURCETYPE.URL })
  @IsOptional()
  resource_type?: RESOURCETYPE;
}