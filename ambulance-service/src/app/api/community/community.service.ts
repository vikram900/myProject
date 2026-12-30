import { Injectable, NotFoundException, BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialApp, SocialAppSchemaType } from 'src/app/schema/social.app.schema';
import { SocialGroupMember, SocialGroupMemberSchemaType } from 'src/app/schema/social.groupmember.schema';
import { SocialPost, SocialPostSchemaType, PostType, PostPrivacy } from 'src/app/schema/social.post.schema';
import { SocialAppInvite, SocialAppInviteSchemaType, InviteStatus } from 'src/app/schema/social.app.invite.schema';
import { CreateSocialAppDto, UpdateSocialAppDto, SocialAppPaginationDto, AddMemberToGroupDto, RemoveMemberFromGroupDto, CreatePostDto, UpdatePostDto, PostPaginationDto, UpdatePostPermissionDto, SendInviteDto, AcceptInviteDto, DeclineInviteDto, InvitePaginationDto } from './dto';
import { FileUploadService } from '@app/common';
import { LocalFileUploadService } from './local-file-upload.service';
import { PostNotificationService } from 'src/app/services/notifications/post-notification.service';
import { v4 as uuid } from 'uuid';
import { GroupMemberRole } from 'src/app/schema/social.groupmember.schema';

@Injectable()
export class CommunityService {
  constructor(
    @InjectModel(SocialApp.name) private readonly socialAppModel: Model<SocialAppSchemaType>,
    @InjectModel(SocialGroupMember.name) private readonly socialGroupMemberModel: Model<SocialGroupMemberSchemaType>,
    @InjectModel(SocialPost.name) private readonly socialPostModel: Model<SocialPostSchemaType>,
    @InjectModel(SocialAppInvite.name) private readonly socialAppInviteModel: Model<SocialAppInviteSchemaType>,
    private readonly fileUploadService: FileUploadService,
    private readonly localFileUploadService: LocalFileUploadService,
    private readonly postNotificationService: PostNotificationService,
  ) {}

  private async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      // Try AWS S3 first
      return await this.fileUploadService.uploadFile(file);
    } catch (error) {
      // Fallback to local storage if AWS fails
      console.warn('AWS upload failed, falling back to local storage:', error.message);
      return await this.localFileUploadService.uploadFile(file);
    }
  }

  async createSocialApp(
    iconFile: Express.Multer.File,
    coverImageFile: Express.Multer.File,
    body: CreateSocialAppDto,
  ) {
    try {
      // Upload icon if provided
      const iconUrl = iconFile ? await this.uploadFile(iconFile) : null;
      
      // Upload cover image (required)
      const coverImageUrl = await this.uploadFile(coverImageFile);

      const socialAppId = uuid();
      const currentDate = new Date();

      const socialApp = new this.socialAppModel({
        socialAppId: socialAppId,
        icon: iconUrl,
        cover_image: coverImageUrl,
        isDeleted: false,
        createdOn: currentDate,
        modifiedOn: currentDate,
        ...body,
      });

      const savedSocialApp = await socialApp.save();

      try {
        await this.socialGroupMemberModel.create({
          socialGroupMemberId: uuid(),
          socialAppId: socialAppId,
          userId: body.author, 
          role: GroupMemberRole.ADMIN,
          createdOn: currentDate,
          modifiedOn: currentDate,
          isDeleted: false
        });
      } catch (memberError) {

        console.error('Failed to add author as admin member:', memberError.message);
      }

      return savedSocialApp;
    } catch (error) {
      throw new BadRequestException(`Social app creation failed: ${error.message}`);
    }
  }

  async getSocialApps(query: SocialAppPaginationDto) {
    try {
      const { pageNumber = 1, pageSize = 10, search } = query;
      const skip = (pageNumber - 1) * pageSize;

      const filter: any = { isDeleted: false };
      
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      const [socialApps, total] = await Promise.all([
        this.socialAppModel
          .find(filter)
          .sort({ createdOn: -1 })
          .skip(skip)
          .limit(pageSize)
          .exec(),
        this.socialAppModel.countDocuments(filter),
      ]);

      return {
        data: socialApps,
        total,
        pageNumber,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    } catch (error) {
      throw new BadRequestException(`Failed to fetch social apps: ${error.message}`);
    }
  }

  async getSocialAppById(socialAppId: string) {
    try {
      const socialApp = await this.socialAppModel
        .findOne({ socialAppId, isDeleted: false })
        .exec();

      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      return socialApp;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch social app: ${error.message}`);
    }
  }

  async getSocialAppWithMembers(socialAppId: string) {
    try {
      const socialApp = await this.socialAppModel
        .findOne({ socialAppId, isDeleted: false })
        .exec();

      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Get all active members
      const members = await this.socialGroupMemberModel.find({
        socialAppId,
        isDeleted: false
      }).select('-__v -_id');

      return {
        ...socialApp.toObject(),
        members: members.map(member => ({
          socialGroupMemberId: member.socialGroupMemberId,
          userId: member.userId,
          role: member.role,
          joinedOn: member.createdOn
        })),
        totalMembers: members.length
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to fetch social app with members: ${error.message}`);
    }
  }

  async updateSocialApp(
    socialAppId: string,
    iconFile: Express.Multer.File,
    coverImageFile: Express.Multer.File,
    body: UpdateSocialAppDto,
  ) {
    try {
      const existingSocialApp = await this.socialAppModel
        .findOne({ socialAppId, isDeleted: false })
        .exec();

      if (!existingSocialApp) {
        throw new NotFoundException('Social app not found');
      }

      const updateData: any = {
        ...body,
        modifiedOn: new Date(),
      };

      // Upload new icon if provided
      if (iconFile) {
        updateData.icon = await this.uploadFile(iconFile);
      }

      // Upload new cover image if provided
      if (coverImageFile) {
        updateData.cover_image = await this.uploadFile(coverImageFile);
      }

      const updatedSocialApp = await this.socialAppModel
        .findOneAndUpdate(
          { socialAppId, isDeleted: false },
          updateData,
          { new: true }
        )
        .exec();

      return updatedSocialApp;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update social app: ${error.message}`);
    }
  }

  async deleteSocialApp(socialAppId: string) {
    try {
      const socialApp = await this.socialAppModel
        .findOne({ socialAppId, isDeleted: false })
        .exec();

      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Soft delete
      const deletedSocialApp = await this.socialAppModel
        .findOneAndUpdate(
          { socialAppId, isDeleted: false },
          { 
            isDeleted: true,
            modifiedOn: new Date(),
          },
          { new: true }
        )
        .exec();

      return { message: 'Social app deleted successfully', socialApp: deletedSocialApp };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to delete social app: ${error.message}`);
    }
  }

  // Social Group Member Methods 
  
  async addMemberToGroup(addMemberDto: AddMemberToGroupDto) {
    const { socialAppId, userId, role = GroupMemberRole.USER } = addMemberDto;

    try {
      // Check if social app exists
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Check if user is already a member
      const existingMember = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (existingMember) {
        throw new ConflictException('User is already a member of this group');
      }

      // Create new group member
      const newMember = await this.socialGroupMemberModel.create({
        socialGroupMemberId: uuid(),
        socialAppId,
        userId,
        role,
        createdOn: new Date(),
        modifiedOn: new Date(),
        isDeleted: false
      });

      return {
        success: true,
        message: 'User added to group successfully',
        data: {
          socialGroupMemberId: newMember.socialGroupMemberId,
          socialAppId: newMember.socialAppId,
          userId: newMember.userId,
          role: newMember.role,
          createdOn: newMember.createdOn
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to add user to group: ' + error.message);
    }
  }

  async removeMemberFromGroup(removeMemberDto: RemoveMemberFromGroupDto) {
    const { socialAppId, userId } = removeMemberDto;

    try {
      // Check if social app exists
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Find the member
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new NotFoundException('User is not a member of this group');
      }

      // Soft delete the member
      await this.socialGroupMemberModel.updateOne(
        { socialGroupMemberId: member.socialGroupMemberId },
        { 
          isDeleted: true,
          modifiedOn: new Date()
        }
      );

      return {
        success: true,
        message: 'User removed from group successfully',
        data: {
          socialGroupMemberId: member.socialGroupMemberId,
          socialAppId: member.socialAppId,
          userId: member.userId,
          removedOn: new Date()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to remove user from group: ' + error.message);
    }
  }

  async getGroupMembers(socialAppId: string) {
    try {
      // Check if social app exists
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Get all active members
      const members = await this.socialGroupMemberModel.find({
        socialAppId,
        isDeleted: false
      }).select('-__v -_id');

      return {
        success: true,
        message: 'Group members retrieved successfully',
        data: {
          socialAppId,
          totalMembers: members.length,
          members: members.map(member => ({
            socialGroupMemberId: member.socialGroupMemberId,
            userId: member.userId,
            role: member.role,
            joinedOn: member.createdOn
          }))
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to get group members: ' + error.message);
    }
  }

  async updateMemberRole(socialAppId: string, userId: string, newRole: GroupMemberRole) {
    try {
      // Check if social app exists
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Find the member
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new NotFoundException('User is not a member of this group');
      }

      // Update the role
      await this.socialGroupMemberModel.updateOne(
        { socialGroupMemberId: member.socialGroupMemberId },
        { 
          role: newRole,
          modifiedOn: new Date()
        }
      );

      return {
        success: true,
        message: 'Member role updated successfully',
        data: {
          socialGroupMemberId: member.socialGroupMemberId,
          socialAppId: member.socialAppId,
          userId: member.userId,
          newRole,
          updatedOn: new Date()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update member role: ' + error.message);
    }
  }

  // Post Management Methods

  private async checkPostPermission(socialAppId: string, userId: string): Promise<boolean> {
    try {
      // Get social app and its post permission setting
      // console.log(socialAppId, userId);
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId:socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Get user's role in the group
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new ForbiddenException('User is not a member of this group');
      }

      // Check permission based on postPermission setting
      if (socialApp.postPermission === 'admin') {
        return member.role === GroupMemberRole.ADMIN;
      } else if (socialApp.postPermission === 'member') {
        return true; // All members can post
      }

      return false;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to check post permission: ' + error.message);
    }
  }

  private determinePostType(mediaFiles: Express.Multer.File[]): PostType {
    if (!mediaFiles || mediaFiles.length === 0) {
      return PostType.TEXT;
    }

    const hasImages = mediaFiles.some(file => file.mimetype.startsWith('image/'));
    const hasVideos = mediaFiles.some(file => file.mimetype.startsWith('video/'));
    const hasPdfs = mediaFiles.some(file => file.mimetype === 'application/pdf');

    if (hasImages && hasVideos && hasPdfs) {
      return PostType.MIXED;
    } else if (hasImages && hasVideos) {
      return PostType.MIXED;
    } else if (hasImages && hasPdfs) {
      return PostType.MIXED;
    } else if (hasVideos && hasPdfs) {
      return PostType.MIXED;
    } else if (hasImages) {
      return PostType.IMAGE;
    } else if (hasVideos) {
      return PostType.VIDEO;
    } else if (hasPdfs) {
      return PostType.PDF;
    }

    return PostType.TEXT;
  }

  async createPost(
    mediaFiles: Express.Multer.File[],
    body: CreatePostDto,
  ) {
    try {
      const { socialAppId, content, postType, privacy, userId} = body;
      // console.log(socialAppId, content, postType, userId);
      // Check if user has permission to post
      const hasPermission = await this.checkPostPermission(socialAppId,userId);
      if (!hasPermission) {
        throw new ForbiddenException('You do not have permission to post in this group');
      }

      // Upload media files if provided
      let mediaUrls: string[] = [];
      if (mediaFiles && mediaFiles.length > 0) {
        mediaUrls = await Promise.all(
          mediaFiles.map(file => this.uploadFile(file))
        );
      }

      // Determine post type if not provided
      const finalPostType = postType || this.determinePostType(mediaFiles);

      const socialPostId = uuid();
      const currentDate = new Date();

      const post = new this.socialPostModel({
        socialPostId: socialPostId,
        socialAppId: socialAppId,
        userId: userId,
        content: content,
        mediaUrls: mediaUrls,
        postType: finalPostType,
        privacy: privacy || PostPrivacy.PUBLIC,
        likeCount: 0,
        commentCount: 0,
        createdOn: currentDate,
        modifiedOn: currentDate,
        isDeleted: false,
      });

      const savedPost = await post.save();

      return {
        success: true,
        message: 'Post created successfully',
        data: savedPost
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to create post: ' + error.message);
    }
  }

  async getPosts(socialAppId: string, query: PostPaginationDto) {
    try {
      const { pageNumber = 1, pageSize = 10, search, postType, userId } = query;
      const skip = (pageNumber - 1) * pageSize;

      const filter: any = { 
        socialAppId, 
        isDeleted: false 
      };
      
      if (search) {
        filter.content = { $regex: search, $options: 'i' };
      }

      if (postType) {
        filter.postType = postType;
      }

      if (userId) {
        filter.userId = userId;
      }

      const [posts, total] = await Promise.all([
        this.socialPostModel
          .find(filter)
          .sort({ isPinned: -1, createdOn: -1 })
          .skip(skip)
          .limit(pageSize)
          .exec(),
        this.socialPostModel.countDocuments(filter),
      ]);

      return {
        success: true,
        message: 'Posts retrieved successfully',
        data: {
          posts,
          total,
          pageNumber,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        }
      };
    } catch (error) {
      throw new BadRequestException('Failed to fetch posts: ' + error.message);
    }
  }

  async getPostById(socialPostId: string) {
    try {
      const post = await this.socialPostModel
        .findOne({ socialPostId, isDeleted: false })
        .exec();

      if (!post) {
        throw new NotFoundException('Post not found');
      }

      return {
        success: true,
        message: 'Post retrieved successfully',
        data: post
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch post: ' + error.message);
    }
  }

  async updatePost(
    socialPostId: string,
    userId: string,
    mediaFiles: Express.Multer.File[],
    body: UpdatePostDto,
  ) {
    try {
      const { content, isPinned, postType, privacy } = body;

      // Find the post
      const existingPost = await this.socialPostModel
        .findOne({ socialPostId, isDeleted: false })
        .exec();

      if (!existingPost) {
        throw new NotFoundException('Post not found');
      }

      // Check if user is the author or admin
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId: existingPost.socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new ForbiddenException('User is not a member of this group');
      }

      if (existingPost.userId !== userId && member.role !== GroupMemberRole.ADMIN) {
        throw new ForbiddenException('You can only edit your own posts');
      }

      const updateData: any = {
        modifiedOn: new Date(),
        isEdited: true,
      };

      if (content !== undefined) {
        updateData.content = content;
      }

      if (isPinned !== undefined && member.role === GroupMemberRole.ADMIN) {
        updateData.isPinned = isPinned;
      }

      if (postType !== undefined) {
        updateData.postType = postType;
      }

      if (privacy !== undefined) {
        updateData.privacy = privacy;
      }

      // Upload new media files if provided
      if (mediaFiles && mediaFiles.length > 0) {
        const newMediaUrls = await Promise.all(
          mediaFiles.map(file => this.uploadFile(file))
        );
        updateData.mediaUrls = [...existingPost.mediaUrls, ...newMediaUrls];
      }

      const updatedPost = await this.socialPostModel
        .findOneAndUpdate(
          { socialPostId, isDeleted: false },
          updateData,
          { new: true }
        )
        .exec();

      return {
        success: true,
        message: 'Post updated successfully',
        data: updatedPost
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to update post: ' + error.message);
    }
  }

  async deletePost(socialPostId: string, userId: string) {
    try {
      // Find the post
      const existingPost = await this.socialPostModel
        .findOne({ socialPostId, isDeleted: false })
        .exec();

      if (!existingPost) {
        throw new NotFoundException('Post not found');
      }

      // Check if user is the author or admin
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId: existingPost.socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new ForbiddenException('User is not a member of this group');
      }

      if (existingPost.userId !== userId && member.role !== GroupMemberRole.ADMIN) {
        throw new ForbiddenException('You can only delete your own posts');
      }

      // Soft delete
      const deletedPost = await this.socialPostModel
        .findOneAndUpdate(
          { socialPostId, isDeleted: false },
          { 
            isDeleted: true,
            modifiedOn: new Date(),
          },
          { new: true }
        )
        .exec();

      return {
        success: true,
        message: 'Post deleted successfully',
        data: deletedPost
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete post: ' + error.message);
    }
  }

  async updatePostPermission(socialAppId: string, userId: string, body: UpdatePostPermissionDto) {
    try {
      // Check if user is admin of the group
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new ForbiddenException('User is not a member of this group');
      }

      if (member.role !== GroupMemberRole.ADMIN) {
        throw new ForbiddenException('Only admins can update post permissions');
      }

      // Update post permission
      const updatedSocialApp = await this.socialAppModel
        .findOneAndUpdate(
          { socialAppId, isDeleted: false },
          { 
            postPermission: body.postPermission,
            modifiedOn: new Date(),
          },
          { new: true }
        )
        .exec();

      if (!updatedSocialApp) {
        throw new NotFoundException('Social app not found');
      }

      return {
        success: true,
        message: 'Post permission updated successfully',
        data: {
          socialAppId: updatedSocialApp.socialAppId,
          postPermission: updatedSocialApp.postPermission,
          updatedOn: new Date()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to update post permission: ' + error.message);
    }
  }

  // Social App Invite Methods

  async sendInviteToUsers(sendInviteDto: SendInviteDto, invitedByUserId: string) {
    try {
      const { socialAppId, invitedUserIds, message } = sendInviteDto;

      // Check if social app exists
      const socialApp = await this.socialAppModel.findOne({ 
        socialAppId, 
        isDeleted: false 
      });
      
      if (!socialApp) {
        throw new NotFoundException('Social app not found');
      }

      // Check if the user sending invite is a member and has permission
      const inviterMember = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId: invitedByUserId,
        isDeleted: false
      });

      if (!inviterMember) {
        throw new ForbiddenException('You are not a member of this group');
      }

      // Only admins can send invites
      if (inviterMember.role !== GroupMemberRole.ADMIN) {
        throw new ForbiddenException('Only admins can send invites');
      }

      const currentDate = new Date();
      const expiresOn = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

      const invites = [];
      const failedInvites = [];

      for (const invitedUserId of invitedUserIds) {
        try {
          // Check if user is already a member
          const existingMember = await this.socialGroupMemberModel.findOne({
            socialAppId,
            userId: invitedUserId,
            isDeleted: false
          });

          if (existingMember) {
            failedInvites.push({
              userId: invitedUserId,
              reason: 'User is already a member of this group'
            });
            continue;
          }

          // Check if there's already a pending invite
          const existingInvite = await this.socialAppInviteModel.findOne({
            socialAppId,
            invitedUserId,
            status: InviteStatus.PENDING,
            isDeleted: false
          });

          if (existingInvite) {
            failedInvites.push({
              userId: invitedUserId,
              reason: 'User already has a pending invite'
            });
            continue;
          }

          // Create invite
          const invite = await this.socialAppInviteModel.create({
            inviteId: uuid(),
            socialAppId,
            invitedUserId,
            invitedByUserId,
            status: InviteStatus.PENDING,
            message: message || null,
            createdOn: currentDate,
            modifiedOn: currentDate,
            expiresOn,
            isDeleted: false
          });

          invites.push(invite);

          // Send notification to invited user
          try {
            await this.postNotificationService.sendSocialAppInviteNotification(
              invitedUserId,
              invitedByUserId,
              socialAppId,
              socialApp.name,
              message
            );
          } catch (notificationError) {
            console.error('Failed to send invite notification:', notificationError.message);
          }
        } catch (error) {
          failedInvites.push({
            userId: invitedUserId,
            reason: error.message
          });
        }
      }

      return {
        success: true,
        message: 'Invites processed successfully',
        data: {
          successfulInvites: invites.length,
          failedInvitesCount: failedInvites.length,
          invites: invites.map(invite => ({
            inviteId: invite.inviteId,
            socialAppId: invite.socialAppId,
            invitedUserId: invite.invitedUserId,
            invitedByUserId: invite.invitedByUserId,
            message: invite.message,
            expiresOn: invite.expiresOn,
            createdOn: invite.createdOn
          })),
          failedInviteDetails: failedInvites
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to send invites: ' + error.message);
    }
  }

  async acceptInvite(acceptInviteDto: AcceptInviteDto, userId: string) {
    try {
      const { inviteId } = acceptInviteDto;

      // Find the invite
      const invite = await this.socialAppInviteModel.findOne({
        inviteId,
        invitedUserId: userId,
        status: InviteStatus.PENDING,
        isDeleted: false
      });

      if (!invite) {
        throw new NotFoundException('Invite not found or already processed');
      }

      // Check if invite has expired
      if (invite.expiresOn && new Date() > invite.expiresOn) {
        // Mark as expired
        await this.socialAppInviteModel.updateOne(
          { inviteId },
          { 
            status: InviteStatus.EXPIRED,
            modifiedOn: new Date()
          }
        );
        throw new BadRequestException('Invite has expired');
      }

      // Check if user is already a member
      const existingMember = await this.socialGroupMemberModel.findOne({
        socialAppId: invite.socialAppId,
        userId,
        isDeleted: false
      });

      if (existingMember) {
        throw new ConflictException('You are already a member of this group');
      }

      // Add user to group
      await this.socialGroupMemberModel.create({
        socialGroupMemberId: uuid(),
        socialAppId: invite.socialAppId,
        userId,
        role: GroupMemberRole.USER,
        createdOn: new Date(),
        modifiedOn: new Date(),
        isDeleted: false
      });

      // Update invite status
      await this.socialAppInviteModel.updateOne(
        { inviteId },
        { 
          status: InviteStatus.ACCEPTED,
          acceptedOn: new Date(),
          modifiedOn: new Date()
        }
      );

      return {
        success: true,
        message: 'Invite accepted successfully',
        data: {
          inviteId: invite.inviteId,
          socialAppId: invite.socialAppId,
          acceptedOn: new Date()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to accept invite: ' + error.message);
    }
  }

  async declineInvite(declineInviteDto: DeclineInviteDto, userId: string) {
    try {
      const { inviteId } = declineInviteDto;

      // Find the invite
      const invite = await this.socialAppInviteModel.findOne({
        inviteId,
        invitedUserId: userId,
        status: InviteStatus.PENDING,
        isDeleted: false
      });

      if (!invite) {
        throw new NotFoundException('Invite not found or already processed');
      }

      // Update invite status
      await this.socialAppInviteModel.updateOne(
        { inviteId },
        { 
          status: InviteStatus.DECLINED,
          declinedOn: new Date(),
          modifiedOn: new Date()
        }
      );

      return {
        success: true,
        message: 'Invite declined successfully',
        data: {
          inviteId: invite.inviteId,
          socialAppId: invite.socialAppId,
          declinedOn: new Date()
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to decline invite: ' + error.message);
    }
  }

  async getUserInvites(userId: string, query: InvitePaginationDto) {
    try {
      const { pageNumber = 1, pageSize = 10, status } = query;
      const skip = (pageNumber - 1) * pageSize;

      const filter: any = { 
        invitedUserId: userId,
        isDeleted: false 
      };
      
      if (status) {
        filter.status = status;
      }

      const [invites, total] = await Promise.all([
        this.socialAppInviteModel
          .find(filter)
          .populate('socialAppId', 'name description icon cover_image')
          .sort({ createdOn: -1 })
          .skip(skip)
          .limit(pageSize)
          .exec(),
        this.socialAppInviteModel.countDocuments(filter),
      ]);

      return {
        success: true,
        message: 'User invites retrieved successfully',
        data: {
          invites: invites.map(invite => ({
            inviteId: invite.inviteId,
            socialAppId: invite.socialAppId,
            invitedByUserId: invite.invitedByUserId,
            status: invite.status,
            message: invite.message,
            createdOn: invite.createdOn,
            expiresOn: invite.expiresOn,
            acceptedOn: invite.acceptedOn,
            declinedOn: invite.declinedOn
          })),
          total,
          pageNumber,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        }
      };
    } catch (error) {
      throw new BadRequestException('Failed to get user invites: ' + error.message);
    }
  }

  async getSentInvites(userId: string, socialAppId: string, query: InvitePaginationDto) {
    try {
      const { pageNumber = 1, pageSize = 10, status } = query;
      const skip = (pageNumber - 1) * pageSize;

      // Check if user is admin of the group
      const member = await this.socialGroupMemberModel.findOne({
        socialAppId,
        userId,
        isDeleted: false
      });

      if (!member) {
        throw new ForbiddenException('You are not a member of this group');
      }

      if (member.role !== GroupMemberRole.ADMIN) {
        throw new ForbiddenException('Only admins can view sent invites');
      }

      const filter: any = { 
        socialAppId,
        invitedByUserId: userId,
        isDeleted: false 
      };
      
      if (status) {
        filter.status = status;
      }

      const [invites, total] = await Promise.all([
        this.socialAppInviteModel
          .find(filter)
          .sort({ createdOn: -1 })
          .skip(skip)
          .limit(pageSize)
          .exec(),
        this.socialAppInviteModel.countDocuments(filter),
      ]);

      return {
        success: true,
        message: 'Sent invites retrieved successfully',
        data: {
          invites: invites.map(invite => ({
            inviteId: invite.inviteId,
            socialAppId: invite.socialAppId,
            invitedUserId: invite.invitedUserId,
            status: invite.status,
            message: invite.message,
            createdOn: invite.createdOn,
            expiresOn: invite.expiresOn,
            acceptedOn: invite.acceptedOn,
            declinedOn: invite.declinedOn
          })),
          total,
          pageNumber,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        }
      };
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to get sent invites: ' + error.message);
    }
  }
}
