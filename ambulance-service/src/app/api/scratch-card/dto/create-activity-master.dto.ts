import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreateActivityMasterDto {
  @ApiProperty({ 
    description: 'Activity code (unique identifier)',
    example: 'BOOK_CONSULT'
  })
  @IsString()
  activity_code: string;

  @ApiProperty({ 
    description: 'Title of the activity',
    example: 'Book Consultation'
  })
  @IsString()
  title: string;

  @ApiProperty({ 
    description: 'Description of the activity',
    example: 'Book a doctor consultation'
  })
  @IsString()
  description: string;

  @ApiProperty({ 
    description: 'Whether this activity is eligible for rewards',
    example: true,
    default: true
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  @IsOptional()
  reward_eligible?: boolean;

  @ApiProperty({ 
    description: 'Points awarded for this activity',
    example: 10,
    minimum: 0
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  points: number;

  @ApiProperty({ 
    description: 'Cooldown hours before activity can be repeated',
    example: 24,
    minimum: 0
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cooldown_hours: number;
}
