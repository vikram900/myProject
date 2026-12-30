import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class ResponseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  question_id: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  option_id?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  answer_text?: string;
}

export class SubmitSurveyResponseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  survey_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  order_id: string;

  @ApiProperty({ type: [ResponseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResponseDto)
  responses: ResponseDto[];
}

