import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class VendorGstSettings extends Document {
  @Prop({ required: true})
  vendor_id: string;

  @Prop({ required: true })
  gst_registration_type: string; // regular, composition, unregistered

  @Prop({ required: true })
  gst_number: string;

  @Prop({ type: Object, required: true })
  tax_structure: {
    cgst: number;
    sgst: number;
    igst: number;
  };

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorGstSettingsSchema = SchemaFactory.createForClass(VendorGstSettings);

