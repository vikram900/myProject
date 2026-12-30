import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class VendorCategory extends Document {
  @Prop({ required: false })
  categoryId: string;

  @Prop({ required: true })
  name: string; 

  @Prop({ default: false })
  isDeleted: boolean;
}

export const VendorCategoryTypeSchema = SchemaFactory.createForClass(VendorCategory);

VendorCategoryTypeSchema.index({ categoryId: 1 });

