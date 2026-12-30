import { IsString, IsDateString, IsBoolean, IsArray, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRenewalDto {
  @ApiProperty({ example: 'VEN123', description: 'Vendor ID' })
  @IsString()
  vendor_id: string;

  @ApiProperty({ example: 'subscription', description: 'Item type (subscription, warranty, license, etc.)' })
  @IsString()
  item_type: string;

  @ApiProperty({ example: 'AMC Contract', description: 'Renewal title' })
  @IsString()
  title: string;

  @ApiProperty({ example: '2025-01-01', description: 'Warranty start date' })
  @IsDateString()
  warranty_start: string;

  @ApiProperty({ example: '2025-12-31', description: 'Warranty end date' })
  @IsDateString()
  warranty_end: string;

  @ApiProperty({ example: '2025-12-15', description: 'Renewal due date' })
  @IsDateString()
  renewal_due_date: string;

  @ApiProperty({ example: true, description: 'Auto renew flag' })
  @IsBoolean()
  auto_renew: boolean;

  @ApiProperty({ example: [7, 3, 1], description: 'Reminder days before renewal', type: [Number] })
  @IsArray()
  @IsNumber({}, { each: true })
  reminder_days: number[];

  @ApiProperty({ example: 'Annual renewal', description: 'Notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

