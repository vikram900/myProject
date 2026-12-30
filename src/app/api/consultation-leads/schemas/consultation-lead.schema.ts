import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ConsultationLead extends Document {
  @Prop({ required: true, })
  consultationLeadId: string;

  @Prop({ required: false })
  doctor_id: number;

  @Prop({ required: false })
  doctor_name: string;

  @Prop({ required: false })
  doctor_email: string;

  @Prop({ required: false })
  doctor_phone: string;

  @Prop({ required: false })
  patient_name: string;

  @Prop({ required: false })
  patient_phone: string;

  @Prop({ required: false })
  patient_gender: string;

  @Prop({ required: false,default:"" })
  center_manager : string;

  @Prop({ required: false })
  patient_age: number;

  @Prop({ required: true })
  is_self: boolean;

  @Prop({ required: false })
  consultation_type: string;

  @Prop({ required: false })
  location_id: string;

  @Prop({ required: false })
  location_title: string;

  @Prop({ required: false })
  location_address: string;

  @Prop({ required: false })
  slot_id: number;

  @Prop({ required: false })
  slot_start: Date;

  @Prop({ required: false })
  slot_end: Date;

  @Prop({ required: false })
  symptoms_text: string;

  @Prop({ type: [String], required: false })
  symptoms_tags: string[];

  @Prop({ type: [String], required: false })
  uploaded_files: string[];

  @Prop({ required: true })
  user_id: number;
  @Prop({
    required: false,
    enum: ['Pending', 'Cancelled', 'Paid', 'no-show'],
    default: 'Pending',
  })
  status: string;

  @Prop({ required: false })
  booking_id?: string;

  @Prop({ required: false })
  paidAt?: Date;
}

export const ConsultationLeadSchema = SchemaFactory.createForClass(ConsultationLead); 