import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostComment, PostCommentSchema } from 'src/app/schema/post.comment.schema';
import { SocialPost, SocialPostSchema } from 'src/app/schema/social.post.schema';
import { SocialGroupMember, SocialGroupMemberSchema } from 'src/app/schema/social.groupmember.schema';
import { PostCommentController } from './post-comment.controller';
import { PostCommentService } from './post-comment.service';
import { PostNotificationModule } from 'src/app/services/notifications/post-notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PostComment.name, schema: PostCommentSchema },
      { name: SocialPost.name, schema: SocialPostSchema },
      { name: SocialGroupMember.name, schema: SocialGroupMemberSchema }
    ]),
    PostNotificationModule
  ],
  controllers: [PostCommentController],
  providers: [PostCommentService],
  exports: [PostCommentService]
})
export class PostCommentModule {}
