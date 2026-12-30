import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateVendorCategoryDto {
  @ApiProperty({ example: 'Pharmacy', description: 'Vendor category name', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

