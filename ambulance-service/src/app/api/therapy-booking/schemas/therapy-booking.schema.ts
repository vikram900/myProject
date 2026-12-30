import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class TherapyBooking extends Document {
  @Prop({ required: true, unique: true })
  therapyBookingId: string;

  @Prop({ required: true })
  doctor_id: string;

  @Prop({ required: true })
  doctor_name: string;
  @Prop()
  center_manager : string;

  @Prop({ required: false })
  doctor_phone: string;

  @Prop({ required: true })
  clinic_name: string;
  

  @Prop({ required: false })
  clinic_location_id: string;

  @Prop({ required: true })
  user_id: string;

  @Prop({ required: true })
  service_name: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  treatment: string;

  @Prop({ required: true })
  date: string;

  @Prop({ required: true })
  time: string;

  @Prop({ required: true })
  problem_description: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  branch: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  age: number;

  @Prop({ required: true })
  gender: string;

  @Prop({ required: true })
  payment_mode: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  verified: boolean;

  @Prop({ required: true })
  booking_source: string;

  @Prop({ type: Object, required: true })
  device_info: {
    browser: string;
    referer: string;
  };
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

  @Prop({ required: false, default: false })
  generate_token?: boolean;

  @Prop({ required: false, default: null })
  token?: number;
}

export const TherapyBookingSchema = SchemaFactory.createForClass(TherapyBooking); 