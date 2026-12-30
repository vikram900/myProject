import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostLike, PostLikeSchema } from 'src/app/schema/post.like.schema';
import { SocialPost, SocialPostSchema } from 'src/app/schema/social.post.schema';
import { SocialGroupMember, SocialGroupMemberSchema } from 'src/app/schema/social.groupmember.schema';
import { PostLikeController } from './post-like.controller';
import { PostLikeService } from './post-like.service';
import { PostNotificationModule } from 'src/app/services/notifications/post-notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PostLike.name, schema: PostLikeSchema },
      { name: SocialPost.name, schema: SocialPostSchema },
      { name: SocialGroupMember.name, schema: SocialGroupMemberSchema }
    ]),
    PostNotificationModule
  ],
  controllers: [PostLikeController],
  providers: [PostLikeService],
  exports: [PostLikeService]
})
export class PostLikeModule {}
