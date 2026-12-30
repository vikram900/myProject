import { IsString, IsDateString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddPaymentDto {
  @ApiProperty({ example: 500, description: 'Payment amount' })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: '2025-01-03', description: 'Payment date' })
  @IsDateString()
  payment_date: string;

  @ApiProperty({ example: 'bank', description: 'Payment mode' })
  @IsString()
  mode: string;

  @ApiProperty({ example: 'TXN884821', description: 'Reference number' })
  @IsString()
  reference_no: string;

  @ApiProperty({ example: 'Partial payment', description: 'Payment notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

