import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EmotionResultDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  consultation_id: string;

  @IsNotEmpty()
  @ApiProperty()
  analysed_at: Date;

  @IsObject()
  @IsNotEmpty()
  @ApiProperty()
  emotion_scores: any;
} 