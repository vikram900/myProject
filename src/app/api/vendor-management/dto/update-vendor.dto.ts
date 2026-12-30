import { IsString, IsEmail, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ContactPersonDto {
  @ApiProperty({ example: 'Ravi Kumar', description: 'Contact person name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'ravi@medico.com', description: 'Contact person email', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '9876543211', description: 'Contact person phone', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'Manager', description: 'Contact person designation', required: false })
  @IsOptional()
  @IsString()
  designation?: string;
}

export class UpdateVendorDto {
  @ApiProperty({ example: 'Medico Pharma', description: 'Vendor name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'VT1', description: 'Vendor type ID', required: false })
  @IsOptional()
  @IsString()
  vendorTypeId?: string;

  @ApiProperty({ example: 'uuid-category-id', description: 'Vendor categoryId', required: false })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ example: 'info@medico.com', description: 'Vendor email', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '9876543210', description: 'Vendor phone', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'active', description: 'Vendor status', required: false })
  @IsOptional()
  @IsString()
  status?: string;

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
}

