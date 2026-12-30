import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PostComment, PostCommentSchemaType } from 'src/app/schema/post.comment.schema';
import { SocialPost, SocialPostSchemaType, PostPrivacy } from 'src/app/schema/social.post.schema';
import { SocialGroupMember, SocialGroupMemberSchemaType } from 'src/app/schema/social.groupmember.schema';
import { CreateCommentDto, UpdateCommentDto, GetPostCommentsDto, DeleteCommentDto } from './dto/post-comment.dto';
import { PostNotificationService } from 'src/app/services/notifications/post-notification.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PostCommentService {
  constructor(
    @InjectModel(PostComment.name) private readonly postCommentModel: Model<PostCommentSchemaType>,
    @InjectModel(SocialPost.name) private readonly socialPostModel: Model<SocialPostSchemaType>,
    @InjectModel(SocialGroupMember.name) private readonly socialGroupMemberModel: Model<SocialGroupMemberSchemaType>,
    private readonly postNotificationService: PostNotificationService,
  ) {}

  private async checkCommentPermission(socialPostId: string, userId: string): Promise<boolean> {
    try {
      // Get the post
      const post = await this.socialPostModel.findOne({ 
        socialPostId, 
        isDeleted: false 
      });
      
      if (!post) {
        throw new NotFoundException('Post not found');
      }

      // If post is public, anyone can comment
      if (post.privacy === PostPrivacy.PUBLIC) {
        return true;
      }

      // If post is private, only group members can comment
      if (post.privacy === PostPrivacy.PRIVATE) {
        const member = await this.socialGroupMemberModel.findOne({
          socialAppId: post.socialAppId,
          userId,
          isDeleted: false
        });

        return !!member; // Return true if user is a group member
      }

      return false;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new ForbiddenException('Failed to check comment permission: ' + error.message);
    }
  }

  async createComment(createCommentDto: CreateCommentDto) {
    const { userId, socialPostId, content, parentCommentId } = createCommentDto;

    // Check if user has permission to comment on this post
    const hasPermission = await this.checkCommentPermission(socialPostId, userId);
    if (!hasPermission) {
      throw new ForbiddenException('You do not have permission to comment on this post. Only group members can comment on private posts.');
    }

    // Check if post exists
    const post = await this.socialPostModel.findOne({ socialPostId, isDeleted: false });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // If parentCommentId is provided, check if parent comment exists
    if (parentCommentId) {
      const parentComment = await this.postCommentModel.findOne({
        commentId: parentCommentId,
        socialPostId,
        isDeleted: false
      });
      if (!parentComment) {
        throw new NotFoundException('Parent comment not found');
      }
    }

    // Create new comment
    const newComment = new this.postCommentModel({
      commentId: uuidv4(),
      socialPostId,
      userId,
      content,
      parentCommentId: parentCommentId || null,
      createdOn: new Date(),
      isDeleted: false
    });

    await newComment.save();

    // Update post comment count
    await this.socialPostModel.updateOne(
      { socialPostId },
      { $inc: { commentCount: 1 } }
    );

    // Send notification
    try {
      if (parentCommentId) {
        // This is a reply to a comment
        const parentComment = await this.postCommentModel.findOne({
          commentId: parentCommentId,
          isDeleted: false
        });
        
        if (parentComment) {
          await this.postNotificationService.sendCommentReplyNotification(
            parentComment.userId,
            userId,
            post.content,
            content,
            post.socialAppId
          );
        }
      } else {
        // This is a comment on a post
        await this.postNotificationService.sendPostCommentNotification(
          post.userId,
          userId,
          post.content,
          content,
          post.socialAppId
        );
      }
    } catch (notificationError) {
      // Log notification error but don't fail the comment operation
      console.error('Failed to send comment notification:', notificationError);
    }

    return {
      success: true,
      message: 'Comment created successfully',
      commentId: newComment.commentId
    };
  }

  async updateComment(commentId: string, updateCommentDto: UpdateCommentDto, userId: string) {
    const { content } = updateCommentDto;

    // Find the comment
    const comment = await this.postCommentModel.findOne({
      commentId,
      isDeleted: false
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check if user owns the comment
    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only update your own comments');
    }

    // Update the comment
    await this.postCommentModel.updateOne(
      { commentId },
      { 
        content,
        modifiedOn: new Date()
      }
    );

    return {
      success: true,
      message: 'Comment updated successfully'
    };
  }

  async deleteComment(commentId: string, userId: string) {
    // Find the comment
    const comment = await this.postCommentModel.findOne({
      commentId,
      isDeleted: false
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check if user owns the comment
    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    // Soft delete the comment
    await this.postCommentModel.updateOne(
      { commentId },
      { isDeleted: true }
    );

    // Update post comment count
    await this.socialPostModel.updateOne(
      { socialPostId: comment.socialPostId },
      { $inc: { commentCount: -1 } }
    );

    return {
      success: true,
      message: 'Comment deleted successfully'
    };
  }

  async getPostComments(socialPostId: string) {
    const comments = await this.postCommentModel
      .find({ socialPostId, isDeleted: false })
      .sort({ createdOn: -1 })
      .exec();

    return {
      success: true,
      data: comments,
      count: comments.length
    };
  }

  async getCommentReplies(commentId: string) {
    const replies = await this.postCommentModel
      .find({ parentCommentId: commentId, isDeleted: false })
      .sort({ createdOn: 1 })
      .exec();

    return {
      success: true,
      data: replies,
      count: replies.length
    };
  }

  async getUserComments(userId: string) {
    const comments = await this.postCommentModel
      .find({ userId, isDeleted: false })
      .sort({ createdOn: -1 })
      .exec();

    return {
      success: true,
      data: comments,
      count: comments.length
    };
  }
}
