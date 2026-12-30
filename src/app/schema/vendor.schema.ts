import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Vendor extends Document {
  @Prop({ required: true})
  vendor_id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  vendorTypeId: string; // product, service, utility

  @Prop({ required: true })
  categoryId: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ default: 'active' })
  status: string; // active, suspended, inactive

  @Prop()
  gst_number?: string;

  @Prop()
  pan_number?: string;

  @Prop()
  address?: string;

  @Prop()
  city?: string;

  @Prop()
  state?: string;

  @Prop()
  country?: string;

  @Prop({ type: Object })
  contact_person?: {
    name: string;
    email: string;
    phone: string;
    designation: string;
  };

  @Prop({ type: Object })
  payment_settings?: {
    bank_name: string;
    account_number: string;
    ifsc: string;
    upi: string;
    payment_terms: string;
    credit_limit: number;
  };

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorSchema = SchemaFactory.createForClass(Vendor);

