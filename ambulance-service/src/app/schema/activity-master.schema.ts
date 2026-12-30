import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class ActivityMaster {
  @Prop({ required: true,})
  activity_id: string;

  @Prop({ required: true, unique: true })
  activity_code: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, default: true })
  reward_eligible: boolean;

  @Prop({ required: true, default: 0 })
  points: number;

  @Prop({ required: true, default: 0 })
  cooldown_hours: number;

  @Prop({ required: false, default: Date.now })
  created_at: Date;

  @Prop({ required: false, default: Date.now })
  updated_at: Date;
}

export const ActivityMasterSchema = SchemaFactory.createForClass(ActivityMaster);

// Indexes for better query performance
ActivityMasterSchema.index({ activity_id: 1 });
// activity_code index is automatically created by unique: true, so removed duplicate
ActivityMasterSchema.index({ reward_eligible: 1 });
ActivityMasterSchema.index({ points: 1 });
ActivityMasterSchema.index({ created_at: -1 });

export type ActivityMasterDocument = HydratedDocument<ActivityMaster>;
