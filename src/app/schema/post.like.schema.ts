import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

@Schema()
export class PostLike {
  @Prop({ required: true, unique: true })
  likeId: string;

  @Prop({ required: true })
  socialPostId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  createdOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const PostLikeSchema = SchemaFactory.createForClass(PostLike);

PostLikeSchema.index({ socialPostId: 1 });
PostLikeSchema.index({ userId: 1 });
PostLikeSchema.index({ socialPostId: 1, userId: 1 }, { unique: true });
PostLikeSchema.index({ isDeleted: 1 });

export type PostLikeSchemaType = HydratedDocument<PostLike>;
