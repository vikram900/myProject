import { IsString, IsDateString, IsArray, ValidateNested, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class PurchaseOrderItemDto {
  @ApiProperty({ example: 'Syringe', description: 'Item description' })
  @IsString()
  description: string;

  @ApiProperty({ example: 200, description: 'Quantity' })
  @IsNumber()
  qty: number;

  @ApiProperty({ example: 5, description: 'Rate per unit' })
  @IsNumber()
  rate: number;

  @ApiProperty({ example: 12, description: 'Tax percentage' })
  @IsNumber()
  tax_percent: number;
}

export class CreatePurchaseOrderDto {
  @ApiProperty({ example: 'VEN12345', description: 'Vendor ID' })
  @IsString()
  vendor_id: string;

  @ApiProperty({ example: '2025-01-01', description: 'PO date' })
  @IsDateString()
  po_date: string;

  @ApiProperty({ example: '2025-01-05', description: 'Expected delivery date' })
  @IsDateString()
  expected_delivery_date: string;

  @ApiProperty({ type: [PurchaseOrderItemDto], description: 'Purchase order items' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderItemDto)
  items: PurchaseOrderItemDto[];

  @ApiProperty({ example: 'Urgent delivery', description: 'Notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Purchase order file/image',
  })
  file?: Express.Multer.File;
}

