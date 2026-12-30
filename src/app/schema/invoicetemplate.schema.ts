import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export enum PaymentMode {
  ONLINE = 'online',
  CASH = 'cash',
  UPI = 'upi',
LINK = 'link'
}
@Schema({ timestamps: true })
export class InvoiceTemplate {
  @Prop({ required: false })
  id: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  bookingId : string
  @Prop({ required: false })
  logo: string;

  @Prop({ required: false })
  companyName: string;
  @Prop({
    type: String,
    enum: PaymentMode,
    default: PaymentMode.ONLINE,
  })
  payment_mode: PaymentMode;

  @Prop({ required: false })
  invoiceNumber: string;

  @Prop({ required: false })
  invoice_Prefix: string;

  @Prop({ required: false })
  totalDistance: string;

  @Prop({ required: false })
  totalPrice: number;
  @Prop({ required: false })
  price: string;
  @Prop({ required: false })
  minbilled: string;
  @Prop({ required: false })
  customerName:string
  @Prop({ required: false })
  customerPhone:string
  @Prop({ required: false })
  operatorName:string
  @Prop({ required: false })
  operatorPhone:string
  @Prop({ required: false })
  operatorEmail:string
  @Prop({ required: false })
  ambulanceNumber:string
  @Prop({ required: false })
  PickupAddress:string
  @Prop({ required: false })
  DropAddress:string
  @Prop({ required: false })
  serviceDate:string
  @Prop({ required: false })
  serviceTime:string
  @Prop({ required: false })
  invoiceDate:string
  @Prop({ required: false })
  @Prop({ required: false })
  disclaimer: string;

  @Prop({ required: false })
  note: string;

  @Prop({ required: false })
  terms: string;

  @Prop({ required: false })
  gst_number: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  // Timestamp fields (automatically added by Mongoose when timestamps: true)
  createdAt?: Date;
  updatedAt?: Date;
}

export type InvoiceTemplateDocument = HydratedDocument<InvoiceTemplate>;
export const InvoiceTemplateSchema = SchemaFactory.createForClass(InvoiceTemplate);
