import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

@Schema()
export class PostComment {
  @Prop({ required: true, unique: true })
  commentId: string;

  @Prop({ required: true })
  socialPostId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: false })
  parentCommentId: string; // For nested comments/replies

  @Prop({ required: true })
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const PostCommentSchema = SchemaFactory.createForClass(PostComment);

PostCommentSchema.index({ socialPostId: 1 });
PostCommentSchema.index({ userId: 1 });
PostCommentSchema.index({ parentCommentId: 1 });
PostCommentSchema.index({ socialPostId: 1, createdOn: -1 });
PostCommentSchema.index({ isDeleted: 1 });

export type PostCommentSchemaType = HydratedDocument<PostComment>;
