import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { RewardType, CardStatus } from '../../../schema/scratch-card.schema';

export class CreateScratchCardDto {
  @ApiProperty({ 
    description: 'Name of the scratch card',
    example: 'Welcome Bonus Card'
  })
  @IsString()
  name: string;

  @ApiProperty({ 
    description: 'Description of the scratch card',
    example: 'Scratch to win a welcome bonus!'
  })
  @IsString()
  description: string;

  @ApiProperty({ 
    description: 'Type of reward',
    enum: RewardType,
    example: RewardType.COINS
  })
  @IsEnum(RewardType)
  reward_type: RewardType;

  @ApiProperty({ 
    description: 'Value of the reward',
    example: 100
  })
  @Type(() => Number)
  @IsNumber()
  reward_value: number;

  @ApiProperty({ 
    description: 'Minimum activity points required',
    example: 0,
    default: 0
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_activity_points: number;

  @ApiProperty({ 
    description: 'Probability of winning (0-100)',
    example: 100,
    minimum: 0,
    maximum: 100
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  probability: number;

  @ApiProperty({ 
    description: 'Whether this is a network offer',
    example: true,
    default: false
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  @IsOptional()
  is_network_offer?: boolean;

  @ApiProperty({ 
    description: 'Partner ID for partner offers',
    example: null,
    required: false
  })
  @IsString()
  @IsOptional()
  partner_id?: string;

  @ApiProperty({ 
    description: 'Number of days the card is valid',
    example: 30
  })
  @Type(() => Number)
  @IsNumber()
  valid_days: number;

  @ApiProperty({ 
    description: 'URL of the card image',
    example: '/assets/cards/welcome.png',
    required: false
  })
  @IsString()
  @IsOptional()
  image_url?: string;

  @ApiProperty({ 
    description: 'URL of the terms and conditions',
    example: '/terms/welcome',
    required: false
  })
  @IsString()
  @IsOptional()
  terms_url?: string;

  @ApiProperty({ 
    description: 'Status of the card',
    enum: CardStatus,
    example: CardStatus.ACTIVE,
    default: CardStatus.ACTIVE
  })
  @IsEnum(CardStatus)
  @IsOptional()
  status?: CardStatus;
}
