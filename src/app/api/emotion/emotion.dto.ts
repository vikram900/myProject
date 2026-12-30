import { IsString, IsUrl, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class EmotionDto {
  @IsString() @IsNotEmpty()
  @ApiProperty()
  consultation_id: string;
  @IsUrl() @IsNotEmpty()
  @ApiProperty()
  image_url: string;
  @IsString() @IsNotEmpty()
  @ApiProperty()
  date: string;        // e.g. 2025-06-19
  @IsString() @IsNotEmpty()
  @ApiProperty()
  time: string;        // e.g. 13:30:00
} 