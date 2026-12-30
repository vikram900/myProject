import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AmbulanceRequestDocument = AmbulanceRequest & Document;

@Schema({ timestamps: true }) // adds createdAt, updatedAt
export class AmbulanceRequest {
  @Prop({ required: false })
  name: string;

  @Prop({ required: false })
  phone: string;

  @Prop({ required: false })
  ambulance_booking_id: string;

  @Prop({ required: false, default: 0 }) // 0 = pending
  status: number;

  @Prop({ required: false })
  request_at: Date;

  @Prop({ required: false })
  reason: string;

  @Prop({ required: false })
  doctor_id: string;

  @Prop({ required: false })
  user_id: string;

  @Prop({ required: false })
  request_id: string;

  @Prop({ required: false })
  fcmToken: string;
}

export const AmbulanceRequestSchema =
  SchemaFactory.createForClass(AmbulanceRequest);
