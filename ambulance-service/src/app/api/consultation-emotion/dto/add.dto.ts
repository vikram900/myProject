import { IsString, IsNumber, IsBoolean, IsObject, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultationEmotionDto {
  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  consultation_id: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  emotion_time: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty()
  dominant_emotion: string;
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  center_manager : string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  processing_time: number;

  @ApiProperty({ required: true,default:true })
  
  @IsNotEmpty()
  is_crying: boolean;

  
  @ApiProperty({ required: true })
  @IsNotEmpty()
  cry_confidence: number;

  @ApiProperty({ required: true })
  @IsObject()
  @IsNotEmpty()
  emotion_scores: {
    angry: number;
    disgust: number;
    fear: number;
    happy: number;
    sad: number;
    surprise: number;
    neutral: number;
}
} 

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ConsultationEmotion extends Document {
    @Prop({ required: true })
    consultation_id: string;

    @Prop({ required: true })
    emotion_time: string;

    @Prop({ required: true })
    dominant_emotion: string;
    @Prop()
    center_manager :string

    @Prop({ required: true })
    processing_time: string;
    @Prop({ required: true, default: true })
    is_crying: boolean;
    @Prop({ required: true, default: true })
    cry_confidence: number
    @Prop({ type: Object, required: true })
    emotion_scores: {
        angry: number;
        disgust: number;
        fear: number;
        happy: number;
        sad: number;
        surprise: number;
        neutral: number;
    };
}
export class ConsultationEmotionGetAll {
    @ApiProperty({ required: true })
    pageSize: number;
  
    @ApiProperty({ required: true })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    search: string;
  } 

export const ConsultationEmotionSchema = SchemaFactory.createForClass(ConsultationEmotion); 