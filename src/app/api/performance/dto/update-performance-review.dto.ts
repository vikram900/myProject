import { IsString, IsOptional, IsNumber, IsEnum, IsDateString, IsArray, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ReviewStatus } from 'src/app/schema/employee-performance-review.schema';
import { MetricScoreDto } from './metric-score.dto';

export class UpdatePerformanceReviewDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reviewPeriod?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reviewerId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reviewerName?: string;

  @ApiProperty({ required: false, minimum: 0, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  goals?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  reviewDate?: string;

  @ApiProperty({ enum: ReviewStatus, required: false })
  @IsOptional()
  @IsEnum(ReviewStatus)
  status?: ReviewStatus;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  patientSatisfaction?: number;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taskCompletionRate?: number;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  teamCollaboration?: number;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  professionalDevelopment?: number;

  @ApiProperty({ required: false, type: [MetricScoreDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MetricScoreDto)
  metricScores?: MetricScoreDto[];
}
