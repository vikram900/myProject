import { IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddInvoiceItemDto {
  @ApiProperty({ example: 'Syringe 10ml', description: 'Item description' })
  @IsString()
  description: string;

  @ApiProperty({ example: 200, description: 'Quantity' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ example: 5, description: 'Rate per unit' })
  @IsNumber()
  rate: number;

  @ApiProperty({ example: 12, description: 'Tax percentage' })
  @IsNumber()
  tax_percent: number;
}

