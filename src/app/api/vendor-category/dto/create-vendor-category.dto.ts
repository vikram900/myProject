import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVendorCategoryDto {
  @ApiProperty({ example: 'Pharmacy', description: 'Vendor category name' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

