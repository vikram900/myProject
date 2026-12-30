import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVendorTypeDto {
  @ApiProperty({ example: 'equipment', description: 'Vendor type name' })
  @IsString()
  name: string;
}

