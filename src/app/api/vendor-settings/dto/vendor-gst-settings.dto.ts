import { IsString, IsObject, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class TaxStructureDto {
  @ApiProperty({ example: 9, description: 'CGST percentage' })
  @IsNumber()
  cgst: number;

  @ApiProperty({ example: 9, description: 'SGST percentage' })
  @IsNumber()
  sgst: number;

  @ApiProperty({ example: 0, description: 'IGST percentage' })
  @IsNumber()
  igst: number;
}

export class VendorGstSettingsDto {
  @ApiProperty({ example: 'VEN123', description: 'Vendor ID' })
  @IsString()
  vendor_id: string;

  @ApiProperty({ example: 'regular', description: 'GST registration type (regular, composition, unregistered)' })
  @IsString()
  gst_registration_type: string;

  @ApiProperty({ example: '29ABCDE1234F1Z5', description: 'GST number' })
  @IsString()
  gst_number: string;

  @ApiProperty({ type: TaxStructureDto, description: 'Tax structure with CGST, SGST, IGST' })
  @IsObject()
  @ValidateNested()
  @Type(() => TaxStructureDto)
  tax_structure: TaxStructureDto;
}

