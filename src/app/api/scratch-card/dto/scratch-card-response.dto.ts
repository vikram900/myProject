import { ApiProperty } from '@nestjs/swagger';
import { RewardType, CardStatus } from '../../../schema/scratch-card.schema';

export class ScratchCardResponseDto {
  @ApiProperty({ description: 'Unique identifier' })
  _id: any;

  @ApiProperty({ description: 'Scratch card ID' })
  scratch_card_id: string;

  @ApiProperty({ description: 'Name of the scratch card' })
  name: string;

  @ApiProperty({ description: 'Description of the scratch card' })
  description: string;

  @ApiProperty({ 
    description: 'Type of reward',
    enum: RewardType
  })
  reward_type: RewardType;

  @ApiProperty({ description: 'Value of the reward' })
  reward_value: number;

  @ApiProperty({ description: 'Minimum activity points required' })
  min_activity_points: number;

  @ApiProperty({ description: 'Probability of winning (0-100)' })
  probability: number;

  @ApiProperty({ description: 'Whether this is a network offer' })
  is_network_offer: boolean;

  @ApiProperty({ description: 'Partner ID for partner offers' })
  partner_id?: string;

  @ApiProperty({ description: 'Number of days the card is valid' })
  valid_days: number;

  @ApiProperty({ description: 'URL of the card image' })
  image_url?: string;

  @ApiProperty({ description: 'URL of the terms and conditions' })
  terms_url?: string;

  @ApiProperty({ 
    description: 'Status of the card',
    enum: CardStatus
  })
  status: CardStatus;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: Date;
}

export class PaginatedScratchCardResponseDto {
  @ApiProperty({ 
    description: 'Array of scratch cards',
    type: [ScratchCardResponseDto]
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
