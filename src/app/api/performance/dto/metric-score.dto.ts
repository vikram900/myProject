import { IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MetricScoreDto {
  @ApiProperty({ example: 'metric_patient_satisfaction' })
  @IsString()
  metricId: string;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  value: number;
}
