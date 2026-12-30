import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { CommunityService } from './community.service';
import { CommunityController } from './community.controller';
import { SocialApp, SocialAppSchema } from 'src/app/schema/social.app.schema';
import { SocialGroupMember, SocialGroupMemberSchema } from 'src/app/schema/social.groupmember.schema';
import { SocialPost, SocialPostSchema } from 'src/app/schema/social.post.schema';
import { SocialAppInvite, SocialAppInviteSchema } from 'src/app/schema/social.app.invite.schema';
import { FileUploadService } from '@app/common';
import { LocalFileUploadService } from './local-file-upload.service';
import { PostNotificationService } from 'src/app/services/notifications/post-notification.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SocialApp.name, schema: SocialAppSchema },
      { name: SocialGroupMember.name, schema: SocialGroupMemberSchema },
      { name: SocialPost.name, schema: SocialPostSchema },
      { name: SocialAppInvite.name, schema: SocialAppInviteSchema }
    ]),
    ConfigModule.forRoot()
  ],
  providers: [CommunityService, FileUploadService, LocalFileUploadService, PostNotificationService],
  controllers: [CommunityController],
  exports: [CommunityService],
})
export class CommunityModule {}
