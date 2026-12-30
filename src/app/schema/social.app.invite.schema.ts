import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum InviteStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  EXPIRED = 'expired'
}

@Schema()
export class SocialAppInvite {
  @Prop({ required: true, unique: true })
  inviteId: string;

  @Prop({ required: true })
  socialAppId: string;

  @Prop({ required: true })
  invitedUserId: string;

  @Prop({ required: true })
  invitedByUserId: string;

  @Prop({ required: true, enum: InviteStatus, default: InviteStatus.PENDING })
  status: InviteStatus;

  @Prop({ required: false })
  message?: string;

  @Prop({ required: true, default: Date.now })
  createdOn: Date;

  @Prop({ required: true, default: Date.now })
  modifiedOn: Date;

  @Prop({ required: false })
  acceptedOn?: Date;

  @Prop({ required: false })
  declinedOn?: Date;

  @Prop({ required: false })
  expiresOn?: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const SocialAppInviteSchema = SchemaFactory.createForClass(SocialAppInvite);

// Add indexes for better query performance
SocialAppInviteSchema.index({ socialAppId: 1, invitedUserId: 1 });
SocialAppInviteSchema.index({ invitedUserId: 1, status: 1 });
SocialAppInviteSchema.index({ invitedByUserId: 1 });
SocialAppInviteSchema.index({ expiresOn: 1 });

export type SocialAppInviteSchemaType = HydratedDocument<SocialAppInvite>;
