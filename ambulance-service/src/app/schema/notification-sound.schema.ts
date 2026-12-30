import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum NotificationType {
  BOOKING = 'booking',
  EMERGENCY = 'emergency',
  REMINDER = 'reminder',
  PAYMENT = 'payment',
  GENERAL = 'general',
  AMBULANCE = 'ambulance',
  APPOINTMENT = 'appointment',
  DELIVERY = 'delivery',
  VIDEOCALL='videocall',
}

@Schema({ timestamps: true })
export class NotificationSound {
  @Prop({ required: true })
  soundId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ 
    type: String,
    enum: NotificationType,
    required: true 
  })
  notificationType: NotificationType;

  @Prop({ required: true })
  soundUrl: string;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileSize: number;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: false, default: true })
  isActive: boolean;


  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const NotificationSoundSchema = SchemaFactory.createForClass(NotificationSound);

// Create indexes for better query performance
NotificationSoundSchema.index({ soundId: 1 });
NotificationSoundSchema.index({ notificationType: 1 });
NotificationSoundSchema.index({ isActive: 1, isDeleted: 1 });
NotificationSoundSchema.index({ isDefault: 1 });

export type NotificationSoundDocument = HydratedDocument<NotificationSound>;
