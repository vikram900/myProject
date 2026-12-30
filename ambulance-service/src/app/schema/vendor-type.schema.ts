import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class VendorType extends Document {
  @Prop({ required: true,})
  vendorTypeId: string;

  @Prop({ required: true })
  name: string; // product, service, utility

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorTypeSchema = SchemaFactory.createForClass(VendorType);

