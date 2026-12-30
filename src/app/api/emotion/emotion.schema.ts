// This file has been moved to ./schema/emotion.schema.ts

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Emotion extends Document {
  @Prop({ required: true })
  consultation_id: string;

  @Prop({ required: true })
  analysed_at: Date;

  @Prop({ required: true })
  happy: number;

  @Prop({ required: true })
  sad: number;

  @Prop({ required: true })
  terrified: number;

  @Prop({ required: true })
  crying: number;

  @Prop({ required: true })
  surprised: number;

  @Prop({ required: true })
  neutral: number;
}

export const EmotionSchema = SchemaFactory.createForClass(Emotion); 