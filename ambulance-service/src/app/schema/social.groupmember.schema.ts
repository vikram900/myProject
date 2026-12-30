import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum GroupMemberRole {
  ADMIN = 'admin',
  USER = 'user'
}


@Schema()
export class SocialGroupMember {

    @Prop({  required: true })
  socialGroupMemberId: string;

  @Prop({  required: true })
  socialAppId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: false, enum: GroupMemberRole })
  role: GroupMemberRole;

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const SocialGroupMemberSchema = SchemaFactory.createForClass(SocialGroupMember);

SocialGroupMemberSchema.index({ socialGroupMemberId: 1 });

export type SocialGroupMemberSchemaType = HydratedDocument<SocialGroupMember>;

