import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class VendorTicket extends Document {
  @Prop({ required: true })
  ticket_id: string;

  @Prop({ required: true })
  vendor_id: string;

  @Prop({ required: true })
  issue_type: string; // billing, delivery, quality, other

  @Prop({ required: true })
  priority: string; // low, medium, high, urgent

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: Array, default: [] })
  attachments: string[];

  @Prop({ type: Array, default: [] })
  chat: Array<{
    sender: string; // provider, vendor
    message: string;
    attachments: string[];
    timestamp: Date;
  }>;

  @Prop({ default: 'open' })
  status: string; // open, in_progress, resolved, closed, cancelled

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorTicketSchema = SchemaFactory.createForClass(VendorTicket);

