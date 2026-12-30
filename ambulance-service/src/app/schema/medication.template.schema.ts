import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class MedicationTemplate {
  @Prop({ required: false })
  id: string;

  @Prop({ required: true })
  category_id: string;

  @Prop({ required: true })
  category_name: string;

  @Prop({ required: true })
  condition_id: string;

  @Prop({ required: true })
  condition_name: string;

  @Prop({ required: false })
  description: string;

  @Prop({ required: true })
  weight_unit: string;

  @Prop({ required: false })
  temp_type: string;

  @Prop({ required: false })
  user_id: string;

  @Prop({ required: true })
  height: number;

  @Prop({ required: true })
  height_unit: string;

  @Prop({ required: true })
  min_age: number;

  @Prop({ required: true })
  max_age: number;

  @Prop({ required: true })
  min_weight: number;

  @Prop({ required: true })
  max_weight: number;

  @Prop({ required: true })
  gender: string;

  @Prop({ required: true })
  duration_days: number;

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
        id: String,
        name: String,
        remarks: String,
        time: String,
      },
    ],
    required: true,
    _id: false,
  })
  medications: {
    id: string;
    name: string;
    remarks: string;
    time: string;
  }[];

  @Prop({
    type: [
      {
        id: String,
        name: String,
        remarks: String,
        time: String,
      },
    ],
    required: false,
    _id: false,
  })
  therapies: {
    id: string;
    name: string;
    remarks: string;
    time: string;
  }[];

  @Prop({
    type: [
      {
        id: String,
        name: String,
        remarks: String,
        time: String,
      },
    ],
    required: false,
    _id: false,
  })
  diet: {
    id: string;
    name: string;
    remarks: string;
    time: string;
  }[];
    
  
  @Prop({
    type: [
      {
        id: { type: Number },
        name: { type: String },
        remarks: { type: String },
        type: { type: String },
      },
    ],
    required: false,
    _id: false,
  })
  recommended_tests: {
    id: number;
    name: string;
    remarks: string;
    type: string;
  }[];

  @Prop({ required: true })
  status: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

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
      allergies: [String],
      current_medications: [String],
      chronic_conditions: [String],
      surgery_history: [String],
      family_history: [String],
    },
    required: false,
    _id: false,
  })
  medical_history: {
    allergies: string[];
    current_medications: string[];
    chronic_conditions: string[];
    surgery_history: string[];
    family_history: string[];
  };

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
}

export const MedicationTemplateSchema =
  SchemaFactory.createForClass(MedicationTemplate);
export type MedicationTemplateDocument = HydratedDocument<MedicationTemplate>;
