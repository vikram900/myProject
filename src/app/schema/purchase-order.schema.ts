import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class PurchaseOrder extends Document {
  @Prop({ required: true })
  po_id: string;

  @Prop({ required: true })
  vendor_id: string;

  @Prop({ required: true })
  po_date: Date;

  @Prop({ required: true })
  expected_delivery_date: Date;

  @Prop({ type: Array, default: [] })
  items: Array<{
    description: string;
    qty: number;
    rate: number;
    tax_percent: number;
    amount?: number;
  }>;


  @Prop({ default: 'draft' })
  status: string; // draft, sent, received, cancelled

  @Prop()
  notes?: string;

  @Prop()
  file?: string;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const PurchaseOrderSchema = SchemaFactory.createForClass(PurchaseOrder);

