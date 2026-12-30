import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTicketDto {
  @ApiProperty({ example: 'VEN123', description: 'Vendor ID' })
  @IsString()
  vendor_id: string;

  @ApiProperty({ example: 'billing', description: 'Issue type (billing, delivery, quality, other)' })
  @IsString()
  issue_type: string;

  @ApiProperty({ example: 'high', description: 'Priority (low, medium, high, urgent)' })
  @IsString()
  priority: string;

  @ApiProperty({ example: 'Invoice mismatch', description: 'Ticket subject' })
  @IsString()
  subject: string;

  @ApiProperty({ example: 'Calculation does not match', description: 'Ticket description' })
  @IsString()
  description: string;

  @ApiProperty({ example: [], description: 'Attachment URLs', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

