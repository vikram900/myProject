import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueryPurchaseOrderDto {
  @ApiProperty({ 
    example: 'VEN001', 
    description: 'Filter by vendor ID', 
    required: false 
  })
  @IsOptional()
  @IsString()
  vendor_id?: string;

  @ApiProperty({ 
    example: 'uuid-category-id', 
    description: 'Filter by vendor categoryId', 
    required: false 
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ 
    example: '2025-01-01', 
    description: 'Filter by PO date from (start date)', 
    required: false 
  })
  @IsOptional()
  @IsDateString()
  po_date_from?: string;

  @ApiProperty({ 
    example: '2025-01-31', 
    description: 'Filter by PO date to (end date)', 
    required: false 
  })
  @IsOptional()
  @IsDateString()
  po_date_to?: string;

  @ApiProperty({ 
    example: 'sent', 
    description: 'Filter by status', 
    required: false 
  })
  @IsOptional()
  @IsString()
  status?: string;
}

