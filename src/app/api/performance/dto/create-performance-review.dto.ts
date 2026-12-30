import { IsString, IsOptional, IsNumber, IsEnum, IsDateString, IsArray, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ReviewStatus } from 'src/app/schema/employee-performance-review.schema';
import { MetricScoreDto } from './metric-score.dto';

export class CreatePerformanceReviewDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  organizationId?: string;

  @ApiProperty({ required: true, example: 'emp_xxx' })
  @IsString()
  employeeId: string;

  @ApiProperty({ required: true, example: 'Q3 2025' })
  @IsString()
  reviewPeriod: string;

  @ApiProperty({ required: true })
  @IsString()
  reviewerId: string;

  @ApiProperty({ required: true, example: 'Medical Director' })
  @IsString()
  reviewerName: string;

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

  @ApiProperty({ required: true, example: '2025-10-15' })
  @IsDateString()
  reviewDate: string;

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

  @ApiProperty({ required: false, type: [MetricScoreDto], description: 'Scores by metricId from Performance Metric Master' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MetricScoreDto)
  metricScores?: MetricScoreDto[];
}
