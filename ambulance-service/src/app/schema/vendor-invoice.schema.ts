import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class VendorInvoice extends Document {
  @Prop({ required: true,})
  invoice_id: string;

  @Prop({ required: true })
  vendor_id: string;

  @Prop()
  po_id?: string;

  @Prop({ required: true })
  invoice_number: string;

  @Prop({ required: true })
  invoice_date: Date;

  @Prop({ required: true })
  due_date: Date;

  @Prop({ default: 0 })
  subtotal: number;

  @Prop({ default: 0 })
  tax_amount: number;

  @Prop({ default: 0 })
  total_amount: number;

  @Prop({ default: 0 })
  paid_amount: number;

  @Prop({ default: 0 })
  balance_amount: number;

  @Prop()
  description?: string;

  @Prop()
  attachment_url?: string;

  @Prop({ type: Array, default: [] })
  items: Array<{
    description: string;
    quantity: number;
    rate: number;
    tax_percent: number;
    amount?: number;
  }>;

  @Prop({ type: Array, default: [] })
  payments: Array<{
    amount: number;
    payment_date: Date;
    mode: string;
    reference_no: string;
    notes?: string;
    created_at: Date;
  }>;

  @Prop({ type: Array, default: [] })
  logs: Array<{
    action: string;
    action_by: string;
    comment?: string;
    timestamp: Date;
    old_status?: string;
    new_status?: string;
  }>;

  @Prop({ default: 'pending' })
  status: string; // pending, approved, rejected, partial_paid, paid, cancelled

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorInvoiceSchema = SchemaFactory.createForClass(VendorInvoice);

