import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from 'mongoose';

export enum BookingStatus {
  ACTIVE = "active",
  ACCEPTED = "accepted",
  STARTED = "started",
  ONGOING = "ongoing",
  COMPLETED = "completed",
  REJECTED = "rejected"
}

export enum DoctorStatus {
  ACCEPTED = "accept",
  REJECTED = "reject"
}

@Schema({ timestamps: true })
export class BookingDetails extends Document {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ type: Array, required: false })
  customer: any[];

  @Prop({ type: Object, required: false })
  contactDetails: any;

  @Prop({ required: false })
  operatorId: string;

  @Prop({ required: false })
  driverId: string;

  @Prop({ type: Array, required: false })
  pickup: any[];

  @Prop({ type: Array, required: false })
  drop: any[];

  @Prop({ required: false })
  vehicleId: string;

  @Prop()
  call_room: string;

  @Prop({
    type: String,
    enum: BookingStatus,
    default: BookingStatus.ACTIVE,
  })
  status: BookingStatus;

  @Prop({
    type: {
      doctor_id: String,
      doctor_phone: String,
      request_id: String,
      status: { type: String, enum: DoctorStatus },
      assigned_at: Date
    },
    required: false
  })
  doctorDetails: {
    doctor_id: string;
    doctor_phone: string;
    request_id: string;
    status: DoctorStatus;
    assigned_at: Date;
  };


  @Prop({ required: false })
  totalDistance:string;
  @Prop({ required: true })
  price:string;
  @Prop({ required: false })
  minbilled:string;
  @Prop({ required: false })
  totalPrice:number;

  @Prop({ required: false })
  booking_remark: string;

  @Prop({ required: false })
  emergency_level: string;

  @Prop({ type: Array, required: false })
  booking_snaps: any[];

  @Prop({ type: Array, required: false })
  timeline: any[];

  // @Prop({type:Object,required:false})
  // priceDetails:Record<string,any>;  
  
  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;



}

export const BookingDetailsSchema = SchemaFactory.createForClass(BookingDetails);