import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum Payment_Mode {
  UPI = 'upi',
  CASH = 'cash',
  CARD = 'card',
  WALLET = 'wallet',
  NET_BANKING = 'net-banking',
}

export enum DeliveryMode {
  HOME_DELIVERY = 'home-delivery',
  PICKUP = 'pickup',
}

@Schema({ timestamps: true })
export class MedicineItem {
  @Prop({ required: false })
  id?: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false, default: '' })
  batchNumber?: string;

  @Prop({ required: true })
  mrp: number;

  @Prop({ required: true, default: 0 })
  discount: number;

  @Prop({ required: true })
  gst: number;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  total: number;
}


export const MedicineItemSchema = SchemaFactory.createForClass(MedicineItem);

@Schema({ timestamps: true })
export class PharmacyOrder extends Document {
  @Prop({ required: true,})
  pharmacyOrderId: string;

  @Prop({ required: true })
  clinicId: string;

  @Prop({ required: true })
  locationId: string;

  @Prop({ required: true, default: 'Pharmacy' })
  billingCategory: string;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  date: Date;

  @Prop({
    required: true,
    enum: Payment_Mode,
    default: Payment_Mode.UPI,
  })
  paymentMode: Payment_Mode;

  @Prop({
    required: true,
    enum: DeliveryMode,
    default: DeliveryMode.HOME_DELIVERY,
  })
  deliveryMode: DeliveryMode;

  @Prop({
    type: [MedicineItemSchema],
    required: true,
    default: [],
  })
  medicines: MedicineItem[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true, default: 0 })
  totalDiscount: number;

  @Prop({ required: true, default: 0 })
  totalGST: number;

  @Prop({ required: true })
  grandTotal: number;

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;
}
// console

export const PharmacyOrderSchema = SchemaFactory.createForClass(PharmacyOrder);
