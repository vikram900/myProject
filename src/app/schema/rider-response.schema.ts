import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({ timestamps: true })
export class RiderResponse extends Document {
  @Prop({ required: true })
  order_id: string;

  @Prop({ required: true })
  rider_id: string;

  @Prop({ 
    required: true,
    enum: ['accepted', 'rejected']
  })
  response: 'accepted' | 'rejected';

  @Prop({ required: false })
  responded_at?: Date;
}

export const RiderResponseSchema = SchemaFactory.createForClass(RiderResponse);

