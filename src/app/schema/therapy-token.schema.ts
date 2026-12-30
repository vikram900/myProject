import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TherapyTokenDocument = TherapyToken & Document;
@Schema({ timestamps: true })
export class TherapyToken {
  @Prop({ required: true })
  doctor_id: string;
  @Prop({ required: true })
  branch: string;
  @Prop({ required: true })
  date: string; // YYYY-MM-DD
  @Prop({ required: true })
  last_token: number;
}
export const TherapyTokenSchema = SchemaFactory.createForClass(TherapyToken);
