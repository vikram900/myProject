import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum PostType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  PDF = 'pdf',
  MIXED = 'mixed'
}

export enum PostPrivacy {
  PUBLIC = 'public',
  PRIVATE = 'private'
}

@Schema()
export class SocialPost {
  @Prop({ required: true })
  socialPostId: string;

  @Prop({ required: true })
  socialAppId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: false, type: [String], default: [] })
  mediaUrls: string[];

  @Prop({ required: false, enum: PostType, default: PostType.TEXT })
  postType: PostType;

  @Prop({ required: false, enum: PostPrivacy, default: PostPrivacy.PUBLIC })
  privacy: PostPrivacy;

  @Prop({ required: true, default: 0 })
  likeCount: number;

  @Prop({ required: true, default: 0 })
  commentCount: number;

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const SocialPostSchema = SchemaFactory.createForClass(SocialPost);

SocialPostSchema.index({ socialPostId: 1 });
SocialPostSchema.index({ socialAppId: 1, createdOn: -1 });
SocialPostSchema.index({ userId: 1 });
SocialPostSchema.index({ socialAppId: 1, isDeleted: 1 });

export type SocialPostSchemaType = HydratedDocument<SocialPost>;
