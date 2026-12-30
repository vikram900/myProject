import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum PartnerStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Schema({ timestamps: true })
export class PartnerMaster {
  @Prop({ required: true })
  partner_id: string;

  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: false })
  logo_url: string;

  @Prop({ required: true })
  contact_email: string;

  @Prop({ required: false })
  offer_url: string;

  @Prop({ required: false })
  redemption_api: string;

  @Prop({
    type: String,
    enum: PartnerStatus,
    default: PartnerStatus.ACTIVE,
  })
  status: PartnerStatus;


}

export const PartnerMasterSchema = SchemaFactory.createForClass(PartnerMaster);

// Indexes for better query performance
PartnerMasterSchema.index({ partner_id: 1 });
// name index is automatically created by unique: true, so removed duplicate
PartnerMasterSchema.index({ status: 1 });
PartnerMasterSchema.index({ contact_email: 1 });
PartnerMasterSchema.index({ created_at: -1 });

export type PartnerMasterDocument = HydratedDocument<PartnerMaster>;
