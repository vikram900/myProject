import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';



@Schema()
export class MedicationTemplateHistory {

  @Prop({ required: true })
  consultation_id: string;

  @Prop({ required: true })
  doctor_id: string;

  @Prop({ required: true })
  template_id: string;

  @Prop({ required: true })
  recommended: string;

  @Prop({ required: true })
  rating: number;

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
  
}

export const MedicationTemplateHistorySchema = SchemaFactory.createForClass(MedicationTemplateHistory);
export type MedicationTemplateHistoryDocument = HydratedDocument<MedicationTemplateHistory>; 