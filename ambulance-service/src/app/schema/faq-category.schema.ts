import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export type FaqCategoryDocument = FaqCategory & Document;

@Schema({ timestamps: true })
export class FaqCategory {
  @Prop({ type: String, required: true, default: uuidv4 })
  categoryId: string;

  @Prop({ type: String, required: true })
  category_name: string;

  // @Prop({ type: String, required: true })
  // reference_id: string; // doctorId, hospitalId, etc.

  @Prop({ default: false })
  isDeleted: boolean;
}

export const FaqCategorySchema = SchemaFactory.createForClass(FaqCategory);

FaqCategorySchema.index({ categoryId: 1 });
FaqCategorySchema.index({ reference_id: 1 });
FaqCategorySchema.index({ category_name: 1 });
