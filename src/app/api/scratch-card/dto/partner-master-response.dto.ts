import { ApiProperty } from '@nestjs/swagger';
import { PartnerStatus } from '../../../schema/partner-master.schema';

export class PartnerMasterResponseDto {
  @ApiProperty({ description: 'Unique identifier' })
  _id: any;

  @ApiProperty({ description: 'Partner ID' })
  partner_id: string;

  @ApiProperty({ description: 'Name of the partner' })
  name: string;

  @ApiProperty({ description: 'URL of the partner logo' })
  logo_url?: string;

  @ApiProperty({ description: 'Contact email for the partner' })
  contact_email: string;

  @ApiProperty({ description: 'URL for partner offers' })
  offer_url?: string;

  @ApiProperty({ description: 'API endpoint for redemption' })
  redemption_api?: string;

  @ApiProperty({ 
    description: 'Status of the partner',
    enum: PartnerStatus
  })
  status: PartnerStatus;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: Date;
}

export class PaginatedPartnerMasterResponseDto {
  @ApiProperty({ 
    description: 'Array of partners',
    type: [PartnerMasterResponseDto]
  })
  data: any[];

  @ApiProperty({ description: 'Total number of items' })
  total: number;

  @ApiProperty({ description: 'Current page number' })
  page: number;

  @ApiProperty({ description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;
}
