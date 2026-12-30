import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VideoCallDocument = VideoCall & Document;

@Schema({ timestamps: true }) // adds createdAt, updatedAt
export class VideoCall {
  @Prop({ required: false })
  patient_name: string;

  @Prop({ required: false })
  family_person_name: string;

  @Prop({ required: false })
  call_room_link: string;

  @Prop({ required: false })
  phone: string;

  @Prop({ required: false })
  email: string;

  @Prop({ required: false })
  shortUrlId:string

}

export const VideoCallSchema = SchemaFactory.createForClass(VideoCall);
