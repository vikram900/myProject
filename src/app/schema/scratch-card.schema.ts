import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum RewardType {
  COINS = 'coins',
  CASH = 'cash',
  PARTNER_OFFER = 'partner_offer',
}

export enum CardStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
}

@Schema({ timestamps: true })
export class ScratchCard {

  @Prop({ required: true, })
  scratch_card_id: string;
  @Prop({ required: true })
  name: string;



  @Prop({ required: true })
  description: string;

  @Prop({
    type: String,
    enum: RewardType,
    required: true,
  })
  reward_type: RewardType;

  @Prop({ required: true })
  reward_value: number;

  @Prop({ required: true, default: 0 })
  min_activity_points: number;

  @Prop({ required: true, min: 0, max: 100 })
  probability: number;

  @Prop({ required: true, default: false })
  is_network_offer: boolean;

  @Prop({ required: false, default: null })
  partner_id: string;

  @Prop({ required: true })
  valid_days: number;

  @Prop({ required: false })
  image_url: string;

  @Prop({ required: false })
  terms_url: string;

  @Prop({
    type: String,
    enum: CardStatus,
    default: CardStatus.ACTIVE,
  })
  status: CardStatus;

  @Prop({ required: false, default: Date.now })
  created_at: Date;

  @Prop({ required: false, default: Date.now })
  updated_at: Date;
}

export const ScratchCardSchema = SchemaFactory.createForClass(ScratchCard);

// Indexes for better query performance
ScratchCardSchema.index({ scratch_card_id: 1 });
ScratchCardSchema.index({ status: 1 });
ScratchCardSchema.index({ reward_type: 1 });
ScratchCardSchema.index({ is_network_offer: 1 });
ScratchCardSchema.index({ partner_id: 1 });
ScratchCardSchema.index({ created_at: -1 });

export type ScratchCardDocument = HydratedDocument<ScratchCard>;
