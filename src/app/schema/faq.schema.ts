import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FaqDocument = Faq & Document;

@Schema({ timestamps: true })
export class Faq {
  @Prop({ type: String, required: true })
  faqId: string;

  @Prop({ type: String, required: true })
  categoryId: string;
@Prop({ type: String, required: true })
  reference_id: string;
  @Prop({ type: String, required: true })
  question: string;

  @Prop({ type: String, required: true })
  answer: string;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const FaqSchema = SchemaFactory.createForClass(Faq);

FaqSchema.index({ faqId: 1 });
FaqSchema.index({ categoryId: 1 });
FaqSchema.index({ question: 1 });
