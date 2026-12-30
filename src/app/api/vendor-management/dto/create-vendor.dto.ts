import { IsString, IsEmail, IsOptional, IsObject, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ContactPersonDto {
  @ApiProperty({ example: 'Ravi Kumar', description: 'Contact person name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'ravi@medico.com', description: 'Contact person email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '9876543211', description: 'Contact person phone' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'Manager', description: 'Contact person designation' })
  @IsString()
  designation: string;
}

class PaymentSettingsDto {
  @ApiProperty({ example: 'HDFC Bank', description: 'Bank name' })
  @IsString()
  bank_name: string;

  @ApiProperty({ example: '123456789012', description: 'Account number' })
  @IsString()
  account_number: string;

  @ApiProperty({ example: 'HDFC000124', description: 'IFSC code' })
  @IsString()
  ifsc: string;

  @ApiProperty({ example: 'medico@upi', description: 'UPI ID' })
  @IsString()
  upi: string;

  @ApiProperty({ example: 'Net30', description: 'Payment terms' })
  @IsString()
  payment_terms: string;

  @ApiProperty({ example: 200000, description: 'Credit limit' })
  @IsNumber()
  credit_limit: number;
}

export class CreateVendorDto {
  @ApiProperty({ example: 'Medico Pharma', description: 'Vendor name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'VT1', description: 'Vendor type ID' })
  @IsString()
  vendorTypeId: string;

  @ApiProperty({ example: 'uuid-category-id', description: 'Vendor categoryId' })
  @IsString()
  categoryId: string;

  @ApiProperty({ example: 'info@medico.com', description: 'Vendor email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '9876543210', description: 'Vendor phone' })
  @IsString()
  phone: string;

  @ApiProperty({ example: '29ABCDE1234F1Z5', description: 'GST number', required: false })
  @IsOptional()
  @IsString()
  gst_number?: string;

  @ApiProperty({ example: 'ABCDE1234F', description: 'PAN number', required: false })
  @IsOptional()
  @IsString()
  pan_number?: string;

  @ApiProperty({ example: 'Main Street', description: 'Address', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'Mumbai', description: 'City', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ example: 'MH', description: 'State', required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: 'India', description: 'Country', required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ type: ContactPersonDto, description: 'Contact person details', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ContactPersonDto)
  contact_person?: ContactPersonDto;

  @ApiProperty({ type: PaymentSettingsDto, description: 'Payment settings', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PaymentSettingsDto)
  payment_settings?: PaymentSettingsDto;
}

