import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Renewal extends Document {
  @Prop({ required: true, unique: true })
  renewal_id: string;

  @Prop({ required: true })
  vendor_id: string;

  @Prop({ required: true })
  item_type: string; // subscription, warranty, license, etc.

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  warranty_start: Date;

  @Prop({ required: true })
  warranty_end: Date;

  @Prop({ required: true })
  renewal_due_date: Date;

  @Prop({ default: false })
  auto_renew: boolean;

  @Prop({ type: Array, default: [] })
  reminder_days: number[]; // [7, 3, 1] days before renewal

  @Prop()
  notes?: string;

  @Prop({ default: 'active' })
  status: string; // active, renewal_due, renewed, expired, cancelled

  @Prop({ default: false })
  isDeleted: boolean;
}

export const RenewalSchema = SchemaFactory.createForClass(Renewal);

