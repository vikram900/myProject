import { ApiProperty } from '@nestjs/swagger';

export class ActivityMasterResponseDto {
  @ApiProperty({ description: 'Unique identifier' })
  _id: any;

  @ApiProperty({ description: 'Activity ID' })
  activity_id: string;

  @ApiProperty({ description: 'Activity code' })
  activity_code: string;

  @ApiProperty({ description: 'Title of the activity' })
  title: string;

  @ApiProperty({ description: 'Description of the activity' })
  description: string;

  @ApiProperty({ description: 'Whether this activity is eligible for rewards' })
  reward_eligible: boolean;

  @ApiProperty({ description: 'Points awarded for this activity' })
  points: number;

  @ApiProperty({ description: 'Cooldown hours before activity can be repeated' })
  cooldown_hours: number;

  @ApiProperty({ description: 'Creation timestamp' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updated_at: Date;
}

export class PaginatedActivityMasterResponseDto {
  @ApiProperty({ 
    description: 'Array of activities',
    type: [ActivityMasterResponseDto]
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
