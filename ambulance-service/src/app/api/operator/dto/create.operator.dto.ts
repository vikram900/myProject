import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsNotEmpty, IsOptional, IsArray, IsNumber, ValidateNested, IsUrl } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { roleType } from 'src/app/schema/user.schema';

class BankingDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  account_number?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  account_holder?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  ifsc?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  bank?: string;
}

class OfficeDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  city?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  state?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  address?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ required: false })
  lat?: number;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ required: false })
  long?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  phone?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  contact_person?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  title?: string;
}

export class CreateOperatorDto {
    @IsString()
    @ApiProperty()
    firstName: string;

    @IsString()
    @ApiProperty()
    lastName: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary' }) 
    profilePic: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: 'Cover image for agency' }) 
    coverImage?: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: 'Icon/logo for agency' }) 
    icon?: string;  

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    email: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    password: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty()
    phoneNumber: string;

    @IsOptional()
    @ApiProperty({ required: false, default: "INDIVIDUAL" })
    role: string;

    @IsOptional()
    @ApiProperty({ required: false, default: "ACTIVE" })
    status: string;

    // Agency Information
    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    agency_name?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    address?: string;

    @IsOptional()
    @ApiProperty({ required: false })
    lat?: number;

    @IsOptional()
    @ApiProperty({ required: false })
    long?: number;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    about?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    helpline_no?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    whatsapp_no?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    city?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    state?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    pin?: string;

    // Banking Information
    @IsOptional()
    @Transform(({ value }) => {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return undefined;
        }
      }
      return value;
    })
    @Type(() => BankingDto)
    @ApiProperty({ type: BankingDto, required: false })
    banking?: BankingDto;

    // Offices
    @IsOptional()
    @Transform(({ value }) => {
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
        } catch {
          return [];
        }
      }
      return Array.isArray(value) ? value : [];
    })
    @Type(() => OfficeDto)
    @ApiProperty({ type: [OfficeDto], required: false })
    offices?: OfficeDto[];

    // Social Media Links
    @IsOptional()
    @IsString()
    @IsUrl()
    @ApiProperty({ required: false })
    website?: string;

    @IsOptional()
    @IsString()
    // @IsUrl()
    @ApiProperty({ required: false })
    facebook?: string;

    @IsOptional()
    @IsString()
    // @IsUrl()
    @ApiProperty({ required: false })
    instagram?: string;

    @IsOptional()
    @IsString()
    // @IsUrl()
    @ApiProperty({ required: false })
    linkedin?: string;
}

export class UpdateOperatorDto {
    @IsOptional()
    @IsString()
    @ApiProperty({required:false})
    firstName?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({required:false})
    lastName?: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary' }) 
    profilePic?: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: 'Cover image for agency' }) 
    coverImage?: string;

    @IsOptional()
    @ApiProperty({ required: false, type: 'string', format: 'binary', description: 'Icon/logo for agency' }) 
    icon?: string;  

    @IsOptional()
    @IsString()
    @ApiProperty({required:false})
    email?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({required:false})
    phoneNumber?: string;

    // Agency Information
    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    agency_name?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    address?: string;

    @IsOptional()
    @Transform(({ value }) => {
      if (value === undefined || value === null || value === '') return undefined;
      const num = Number(value);
      return Number.isNaN(num) ? undefined : num;
    })
    @IsNumber()
    @ApiProperty({ required: false })
    lat?: number;

    @IsOptional()
    @Transform(({ value }) => {
      if (value === undefined || value === null || value === '') return undefined;
      const num = Number(value);
      return Number.isNaN(num) ? undefined : num;
    })
    @IsNumber()
    @ApiProperty({ required: false })
    long?: number;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    about?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    helpline_no?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    whatsapp_no?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    city?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    state?: string;

    @IsOptional()
    @IsString()
    @ApiProperty({ required: false })
    pin?: string;

    // Banking Information
    @IsOptional()
    @ValidateNested()
    @Type(() => BankingDto)
    @ApiProperty({ type: BankingDto, required: false })
    banking?: BankingDto;

    // Offices
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => OfficeDto)
    @ApiProperty({ type: [OfficeDto], required: false })
    offices?: OfficeDto[];

    // Social Media Links
    @IsOptional()
    @IsString()
    @IsUrl()
    @ApiProperty({ required: false })
    website?: string;

    @IsOptional()
    @IsString()
    @IsUrl()
    @ApiProperty({ required: false })
    facebook?: string;

    @IsOptional()
    @IsString()
    @IsUrl()
    @ApiProperty({ required: false })
    instagram?: string;

    @IsOptional()
    @IsString()
    @IsUrl()
    @ApiProperty({ required: false })
    linkedin?: string;
}

export class LoginDto{
    @IsString()
    @IsNotEmpty()
    @ApiProperty({required: true, description: 'Email or phone number for login'})
    emailOrPhone:string

    @IsString()
    @IsNotEmpty()
    @ApiProperty({required: true, description: 'Password for login'})
    password:string;

    @IsOptional()
    @IsString()
    @ApiProperty({required: false})
    lastLoginIp:string

    @IsOptional()
    @IsString()
    @ApiProperty({required: false})
    fcmToken:string

    @IsOptional()
    @IsString()
    @ApiProperty({required: false})
    lastLoginDevice:string

    @IsOptional()
    @IsString()
    @ApiProperty({required: false})
    lastLoginBrowser:string

    @IsEnum(roleType)
    @ApiProperty({required: true, enum: roleType})
    role: string;
}
