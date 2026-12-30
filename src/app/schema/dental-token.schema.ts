import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DentalTokenDocument = DentalToken & Document;
@Schema({ timestamps: true })
export class DentalToken {
  @Prop({ required: true })
  doctor_id: string;
  @Prop({ required: true })
  branch: string;
  @Prop({ required: true })
  date: string; // YYYY-MM-DD
  @Prop({ required: true })
  last_token: number;
}
export const DentalTokenSchema = SchemaFactory.createForClass(DentalToken);
