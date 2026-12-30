import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LabTokenDocument = LabToken & Document;
@Schema({ timestamps: true })
export class LabToken {
  @Prop({ required: true })
  lab_id: string;
  @Prop({ required: true })
  branch_id: string;
  @Prop({ required: true })
  date: string; // YYYY-MM-DD
  @Prop({ required: true })
  last_token: number;
}
export const LabTokenSchema = SchemaFactory.createForClass(LabToken);