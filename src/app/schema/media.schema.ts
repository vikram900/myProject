import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Media extends Document {
   @Prop() mediaId:string 
  @Prop() url: string;
  @Prop() filename: string;
  @Prop() size: number;
  @Prop() mimeType: string;
  @Prop() category: string;
  @Prop() access: string; // 'free' | 'paid'
  @Prop({ default: Date.now }) uploadDate: Date;
}

export const MediaSchema = SchemaFactory.createForClass(Media); 