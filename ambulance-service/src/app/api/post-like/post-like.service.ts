import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PostLike, PostLikeSchemaType } from 'src/app/schema/post.like.schema';
import { SocialPost, SocialPostSchemaType, PostPrivacy } from 'src/app/schema/social.post.schema';
import { SocialGroupMember, SocialGroupMemberSchemaType } from 'src/app/schema/social.groupmember.schema';
import { LikePostDto, UnlikePostDto } from './dto/post-like.dto';
import { PostNotificationService } from 'src/app/services/notifications/post-notification.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PostLikeService {
  constructor(
    @InjectModel(PostLike.name) private readonly postLikeModel: Model<PostLikeSchemaType>,
    @InjectModel(SocialPost.name) private readonly socialPostModel: Model<SocialPostSchemaType>,
    @InjectModel(SocialGroupMember.name) private readonly socialGroupMemberModel: Model<SocialGroupMemberSchemaType>,
    private readonly postNotificationService: PostNotificationService,
  ) {}

  private async checkLikePermission(socialPostId: string, userId: string): Promise<boolean> {
    try {
      // Get the post
      const post = await this.socialPostModel.findOne({ 
        socialPostId, 
        isDeleted: false 
      });
      
      if (!post) {
        throw new NotFoundException('Post not found');
      }

      // If post is public, anyone can like it
      if (post.privacy === PostPrivacy.PUBLIC) {
        return true;
      }

      // If post is private, only group members can like it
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
      throw new ForbiddenException('Failed to check like permission: ' + error.message);
    }
  }

  async likePost(likePostDto: LikePostDto) {
    const { socialPostId,userId } = likePostDto;

    // Check if user has permission to like this post
    const hasPermission = await this.checkLikePermission(socialPostId, userId);
    if (!hasPermission) {
      throw new ForbiddenException('You do not have permission to like this post. Only group members can like private posts.');
    }

    // Check if post exists
    const post = await this.socialPostModel.findOne({ socialPostId, isDeleted: false });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Check if user already liked the post
    const existingLike = await this.postLikeModel.findOne({
      socialPostId,
      userId,
      isDeleted: false
    });

    if (existingLike) {
      throw new ConflictException('Post already liked by user');
    }

    // Create new like
    const newLike = new this.postLikeModel({
      likeId: uuidv4(),
      socialPostId,
      userId,
      createdOn: new Date(),
      isDeleted: false
    });

    await newLike.save();

    // Update post like count
    await this.socialPostModel.updateOne(
      { socialPostId },
      { $inc: { likeCount: 1 } }
    );

    // Send notification to post author
    try {
      await this.postNotificationService.sendPostLikeNotification(
        post.userId,
        userId,
        post.content,
        post.socialAppId
      );
    } catch (notificationError) {
      // Log notification error but don't fail the like operation
      console.error('Failed to send like notification:', notificationError);
    }

    return {
      success: true,
      message: 'Post liked successfully',
      likeId: newLike.likeId
    };
  }

  async unlikePost(unlikePostDto: UnlikePostDto) {
    const { socialPostId,userId } = unlikePostDto;

    // Check if post exists
    const post = await this.socialPostModel.findOne({ socialPostId, isDeleted: false });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Find and soft delete the like
    const existingLike = await this.postLikeModel.findOne({
      socialPostId,
      userId,
      isDeleted: false
    });

    if (!existingLike) {
      throw new NotFoundException('Like not found');
    }

    // Soft delete the like
    await this.postLikeModel.updateOne(
      { likeId: existingLike.likeId },
      { isDeleted: true }
    );

    // Update post like count
    await this.socialPostModel.updateOne(
      { socialPostId },
      { $inc: { likeCount: -1 } }
    );

    return {
      success: true,
      message: 'Post unliked successfully'
    };
  }

  async getPostLikes(socialPostId: string) {
    const likes = await this.postLikeModel
      .find({ socialPostId, isDeleted: false })
      .sort({ createdOn: -1 })
      .exec();

    return {
      success: true,
      data: likes,
      count: likes.length
    };
  }

  async getUserLikes(userId: string) {
    const likes = await this.postLikeModel
      .find({ userId, isDeleted: false })
      .sort({ createdOn: -1 })
      .exec();

    return {
      success: true,
      data: likes,
      count: likes.length
    };
  }

  // async isPostLikedByUser(socialPostId: string, userId: string) {
  //   const like = await this.postLikeModel.findOne({
  //     socialPostId,
  //     userId,
  //     isDeleted: false
  //   });

  //   return {
  //     success: true,
  //     isLiked: !!like
  //   };
  // }
}
