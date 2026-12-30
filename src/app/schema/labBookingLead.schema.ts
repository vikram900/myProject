import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TestBookingDocument = TestBooking & Document;

@Schema({ timestamps: true })
export class TestBooking {
  @Prop({ required: true })
  labBookingId: string;
  @Prop({ required: true })
  test_name: string;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ required: true })
  city: string;
  @Prop({ required: false })
  patient_id:string

  @Prop({ required: true })
  lab_id: string;

  @Prop({ required: true })
  branch_id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  date: string; // ISO string recommended for production (or Date type)

  @Prop({ required: true })
  slot: string; // Optional: Enum validation for standard slot times

  @Prop({ required: true, enum: ['Male', 'Female', 'Other'] })
  gender: string;

  @Prop({ required: true, type: Number })
  age: number;
  @Prop()
  center_manager : string

  @Prop({ required: true, enum: ['at_lab', 'home_pickup'] })
  sample_mode: string;

  @Prop({ default: '' })
  pickup_address: string;

  @Prop({ default: '' })
  remarks: string;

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
  generate_token:boolean
  @Prop({ required: false,default:null })
  token?: number;
}

export const TestBookingSchema = SchemaFactory.createForClass(TestBooking);
