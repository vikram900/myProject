import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FirebaseService } from '../firebase/firebase.service';
import { FcmToken, fcmTokenSchemaType } from 'src/app/schema/fcmtoken.schema';
import { USER, UserSchemaType, roleType } from 'src/app/schema/user.schema';
import { Driver, DriverSchemaType } from 'src/app/schema/driver.schema';
import { Operator, operatorSchemaType } from 'src/app/schema/operator.schema';
import { DoctyPatient } from 'src/app/schema/docty-patient.schema';
import { DoctyDoctor } from 'src/app/schema/docty-doctor.schema';
import { Organization } from 'src/app/schema/organization.schema';
import { messaging } from 'firebase-admin';

@Injectable()
export class PostNotificationService {
  private readonly logger = new Logger(PostNotificationService.name);

  constructor(
    private readonly firebaseService: FirebaseService,
    @InjectModel(FcmToken.name) private readonly fcmTokenModel: Model<fcmTokenSchemaType>,
    @InjectModel(USER.name) private readonly userModel: Model<UserSchemaType>,
    @InjectModel(Driver.name) private readonly driverModel: Model<DriverSchemaType>,
    @InjectModel(Operator.name) private readonly operatorModel: Model<operatorSchemaType>,
    @InjectModel(DoctyPatient.name) private readonly patientModel: Model<DoctyPatient>,
    @InjectModel(DoctyDoctor.name) private readonly doctorModel: Model<DoctyDoctor>,
    @InjectModel(Organization.name) private readonly organizationModel: Model<Organization>,
  ) {}

  // user on role base
  private async getUserName(userId: string, role: roleType): Promise<string> {
    try {
      switch (role) {
        case roleType.DRIVER:
          const driver = await this.driverModel.findOne({ userId, isDeleted: false });
          return driver ? `${driver.firstName || ''} ${driver.lastName || ''}`.trim() : 'Unknown User';
        
        case roleType.OPERATOR:
          const operator = await this.operatorModel.findOne({ userId, isDeleted: false });
          return operator ? `${operator.firstName || ''} ${operator.lastName || ''}`.trim() : 'Unknown User';
        
        case roleType.PATIENT:
          const patient = await this.patientModel.findOne({ userId });
          return patient ? patient.name || 'Unknown User' : 'Unknown User';
        
        case roleType.DOCTOR:
          const doctor = await this.doctorModel.findOne({ userId });
          return doctor ? doctor.name || 'Unknown User' : 'Unknown User';
        
        case roleType.ORGANIZATION:
          const org = await this.organizationModel.findOne({ userId, isActive: true });
          return org ? org.name || 'Unknown User' : 'Unknown User';
        
        default:
          return 'Unknown User';
      }
    } catch (error) {
      this.logger.error(`Error getting user name for userId: ${userId}, role: ${role}`, error);
      return 'Unknown User';
    }
  }

  // fetch fcm token
  private async getFcmToken(userId: string): Promise<string | null> {
    try {
      const fcmToken = await this.fcmTokenModel.findOne({ userId });
      return fcmToken?.fcmToken || null;
    } catch (error) {
      this.logger.error(`Error getting FCM token for userId: ${userId}`, error);
      return null;
    }
  }

  // send notification 
  async sendPostLikeNotification(
    postAuthorId: string,
    likerId: string,
    postContent: string,
    socialAppId: string
  ): Promise<void> {
    try {
     
      if (postAuthorId === likerId) {
        return;
      }

      const fcmToken = await this.getFcmToken(postAuthorId);
      if (!fcmToken) {
        this.logger.warn(`No FCM token found for post author: ${postAuthorId}`);
        return;
      }

      const likerUser = await this.userModel.findOne({ userId: likerId });
      if (!likerUser) {
        this.logger.warn(`User not found for liker: ${likerId}`);
        return;
      }

      const likerName = await this.getUserName(likerId, likerUser.role);
      const truncatedContent = postContent.length > 50 ? postContent.substring(0, 50) + '...' : postContent;

      const message: messaging.Message = {
        token: fcmToken,
        notification: {
          title: 'New Like on Your Post',
          body: `${likerName} liked your post: "${truncatedContent}"`,
          // sound: 'Message.mp3'
        },
        data: {
          type: 'post_like',
          postAuthorId,
          likerId,
          socialAppId,
          postContent: truncatedContent,
          sound: 'Message.mp3'
        },
      };

      const [error, response] = await this.firebaseService.sendMessage(message);
      if (error) {
        this.logger.error('Failed to send post like notification', error);
      } else {
        this.logger.log(`Post like notification sent successfully: ${response}`);
      }
    } catch (error) {
      this.logger.error('Error sending post like notification', error);
    }
  }


  async sendPostCommentNotification(
    postAuthorId: string,
    commenterId: string,
    postContent: string,
    commentContent: string,
    socialAppId: string
  ): Promise<void> {
    try {
      if (postAuthorId === commenterId) {
        return;
      }

      const fcmToken = await this.getFcmToken(postAuthorId);
      if (!fcmToken) {
        this.logger.warn(`No FCM token found for post author: ${postAuthorId}`);
        return;
      }

      const commenterUser = await this.userModel.findOne({ userId: commenterId });
      if (!commenterUser) {
        this.logger.warn(`User not found for commenter: ${commenterId}`);
        return;
      }

      const commenterName = await this.getUserName(commenterId, commenterUser.role);
      const truncatedPostContent = postContent.length > 30 ? postContent.substring(0, 30) + '...' : postContent;
      const truncatedCommentContent = commentContent.length > 40 ? commentContent.substring(0, 40) + '...' : commentContent;

      const message: messaging.Message = {
        token: fcmToken,
        notification: {
          title: 'New Comment on Your Post',
          body: `${commenterName} commented on your post "${truncatedPostContent}": "${truncatedCommentContent}"`,
          // sound: 'Message.mp3'
        },
        data: {
          type: 'post_comment',
          postAuthorId,
          commenterId,
          socialAppId,
          postContent: truncatedPostContent,
          commentContent: truncatedCommentContent,
          sound: 'Message.mp3'
        },
      };

      const [error, response] = await this.firebaseService.sendMessage(message);
      if (error) {
        this.logger.error('Failed to send post comment notification', error);
      } else {
        this.logger.log(`Post comment notification sent successfully: ${response}`);
      }
    } catch (error) {
      this.logger.error('Error sending post comment notification', error);
    }
  }


  async sendCommentReplyNotification(
    parentCommenterId: string,
    replierId: string,
    postContent: string,
    replyContent: string,
    socialAppId: string
  ): Promise<void> {
    try {
      if (parentCommenterId === replierId) {
        return;
      }

      const fcmToken = await this.getFcmToken(parentCommenterId);
      if (!fcmToken) {
        this.logger.warn(`No FCM token found for parent commenter: ${parentCommenterId}`);
        return;
      }

      const replierUser = await this.userModel.findOne({ userId: replierId });
      if (!replierUser) {
        this.logger.warn(`User not found for replier: ${replierId}`);
        return;
      }

      const replierName = await this.getUserName(replierId, replierUser.role);
      const truncatedPostContent = postContent.length > 30 ? postContent.substring(0, 30) + '...' : postContent;
      const truncatedReplyContent = replyContent.length > 40 ? replyContent.substring(0, 40) + '...' : replyContent;

      const message: messaging.Message = {
        token: fcmToken,
        notification: {
          title: 'New Reply to Your Comment',
          body: `${replierName} replied to your comment on "${truncatedPostContent}": "${truncatedReplyContent}"`,
          // sound: 'Message.mp3'
        },
        data: {
          type: 'comment_reply',
          parentCommenterId,
          replierId,
          socialAppId,
          postContent: truncatedPostContent,
          replyContent: truncatedReplyContent,
          sound: 'Message.mp3'
        },
      };

      const [error, response] = await this.firebaseService.sendMessage(message);
      if (error) {
        this.logger.error('Failed to send comment reply notification', error);
      } else {
        this.logger.log(`Comment reply notification sent successfully: ${response}`);
      }
    } catch (error) {
      this.logger.error('Error sending comment reply notification', error);
    }
  }

 
  async sendSocialAppInviteNotification(
    invitedUserId: string,
    inviterUserId: string,
    socialAppId: string,
    socialAppName: string,
    message?: string
  ): Promise<void> {
    try {
      const fcmToken = await this.getFcmToken(invitedUserId);
      if (!fcmToken) {
        this.logger.warn(`No FCM token found for invited user: ${invitedUserId}`);
        return;
      }

      const inviterUser = await this.userModel.findOne({ userId: inviterUserId });
      if (!inviterUser) {
        this.logger.warn(`User not found for inviter: ${inviterUserId}`);
        return;
      }

      const inviterName = await this.getUserName(inviterUserId, inviterUser.role);
      const inviteMessage = message ? `"${message}"` : '';

      const notificationBody = inviteMessage 
        ? `${inviterName} invited you to join "${socialAppName}". ${inviteMessage}`
        : `${inviterName} invited you to join "${socialAppName}"`;

      const firebaseMessage: messaging.Message = {
        token: fcmToken,
        notification: {
          title: 'New Group Invitation',
          body: notificationBody,
          // sound: 'Message.mp3'
        },
        data: {
          type: 'social_app_invite',
          invitedUserId,
          inviterUserId,
          socialAppId,
          socialAppName,
          message: message || '',
          sound: 'Message.mp3'
        },
      };

      const [error, response] = await this.firebaseService.sendMessage(firebaseMessage);
      if (error) {
        this.logger.error('Failed to send social app invite notification', error);
      } else {
        this.logger.log(`Social app invite notification sent successfully: ${response}`);
      }
    } catch (error) {
      this.logger.error('Error sending social app invite notification', error);
    }
  }
}
