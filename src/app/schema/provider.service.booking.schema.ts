import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum BookingMode {
  ONLINE = 'Online',
  OFFLINE = 'Offline',
  HOMEVISIT = 'Home Visit',
}

export enum PaymentStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
}

export enum ServiceBookingStatus {
  CONFIRMED = 'Confirmed',
  CANCELLED = 'Cancelled',
  COMPLETED = 'Completed',
  NOSHOW = 'No-show',
}

@Schema()
export class ServiceBooking {
  @Prop({ required: false })
  bookingId: string;

  @Prop({ required: false })
  service_id: string;

  @Prop({ required: false })
  provider_id: string; 

  @Prop({ required: false })
  user_id: string;

  @Prop({ required: false, enum: BookingMode })
  booking_mode: BookingMode;

  @Prop({ required: false })
  booking_date: Date;

  @Prop({ required: false })
  booking_time: string; 

  @Prop({ required: false })
  price_paid: number;

  @Prop({  required: false})
  currency: string;

  @Prop({ required: false, enum: PaymentStatus })
  payment_status: PaymentStatus;

  @Prop({ required: false, enum: ServiceBookingStatus })
  booking_status: ServiceBookingStatus;

  @Prop()
  transaction_id?: string;

  @Prop()
  notes?: string;

  @Prop()
  prescription_file?: string;

  @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
    @Prop({ required: false, })
    isDeleted: false;
}

export const ServiceBookingSchema = SchemaFactory.createForClass(ServiceBooking);
export type ServiceBookingDocument = HydratedDocument<ServiceBooking>;
