import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInvoiceStatusDto {
  @ApiProperty({ example: 'approved', description: 'New invoice status' })
  @IsString()
  new_status: string;

  @ApiProperty({ example: 'provider', description: 'Action by (provider or vendor)' })
  @IsString()
  action_by: string; // provider, vendor

  @ApiProperty({ example: 'Matched with PO', description: 'Comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

