import { IsString, IsDateString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'VEN12345', description: 'Vendor ID' })
  @IsString()
  vendor_id: string;

  @ApiProperty({ example: 'PO78423', description: 'Purchase Order ID', required: false })
  @IsOptional()
  @IsString()
  po_id?: string;

  @ApiProperty({ example: 'INV-2024-088', description: 'Invoice number' })
  @IsString()
  invoice_number: string;

  @ApiProperty({ example: '2025-01-02', description: 'Invoice date' })
  @IsDateString()
  invoice_date: string;

  @ApiProperty({ example: '2025-01-15', description: 'Due date' })
  @IsDateString()
  due_date: string;

  @ApiProperty({ example: 1000, description: 'Subtotal amount' })
  @IsNumber()
  subtotal: number;

  @ApiProperty({ example: 120, description: 'Tax amount' })
  @IsNumber()
  tax_amount: number;

  @ApiProperty({ example: 1120, description: 'Total amount' })
  @IsNumber()
  total_amount: number;

  @ApiProperty({ example: 'Invoice for medical supplies', description: 'Description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'https://cdn.com/inv.pdf', description: 'Attachment URL', required: false })
  @IsOptional()
  @IsString()
  attachment_url?: string;
}

