import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class MedicationTemplateRequest {

  @Prop({ required: true })
  consultation_id: string;

  @Prop({ required: true })
  age: number;


  @Prop({ required: true })
  weight_unit: string;

  @Prop({ required: true })
  doctor_id: string;

  @Prop({ required: true })
  height: number;

  @Prop({ required: true })
  height_unit: string;

  
//   @Prop({ required: true })
//   max_age: number;

  @Prop({ required: true })
  weight: number;

//   @Prop({ required: true })
//   max_weight: number;


  @Prop({ required: true })
  gender: string;

  

  @Prop({
    type: [
      {
        id: String,
        name: String,
      },
    ],
    required: true,
    _id: false,
  })
  symptoms: { id: string; name: string }[];


  @Prop({
    type: [
      {
        key: String,
        value: String,
        unit: String,
      },
    ],
    required: false,
    _id: false,
  })
  vitals: { key: string; value: string; unit: string }[];
  
  
  @Prop({
    type: {
      smoking_status: String,
      alcohol_consumption: String,
      exercise_frequency: String,
      diet: String,
      sleep_hours: Number,
    },
    required: false,
    _id: false,
  })
  lifestyle: {
    smoking_status: string;
    alcohol_consumption: string;
    exercise_frequency: string;
    diet: string;
    sleep_hours: number;
  };

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
  
}

export const MedicationTemplateRequestSchema = SchemaFactory.createForClass(MedicationTemplateRequest);
export type MedicationTemplateRequestDocument = HydratedDocument<MedicationTemplateRequest>; 