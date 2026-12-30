import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, Min, IsBoolean } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { RewardType, CardStatus } from '../../../schema/scratch-card.schema';

export class QueryScratchCardDto {
  @ApiProperty({ 
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ 
    description: 'Number of items per page',
    example: 10,
    default: 10,
    required: false
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiProperty({ 
    description: 'Search by name',
    example: 'Welcome',
    required: false
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ 
    description: 'Filter by reward type',
    enum: RewardType,
    required: false
  })
  @IsOptional()
  @IsEnum(RewardType)
  reward_type?: RewardType;

  @ApiProperty({ 
    description: 'Filter by status',
    enum: CardStatus,
    required: false
  })
  @IsOptional()
  @IsEnum(CardStatus)
  status?: CardStatus;

  @ApiProperty({ 
    description: 'Filter by network offers only',
    example: true,
    required: false
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsOptional()
  @IsBoolean()
  is_network_offer?: boolean;

  @ApiProperty({ 
    description: 'Filter by partner ID',
    example: 'partner123',
    required: false
  })
  @IsOptional()
  @IsString()
  partner_id?: string;
}
