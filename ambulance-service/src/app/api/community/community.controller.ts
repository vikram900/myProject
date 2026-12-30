import { 
  Controller, 
  Post, 
  Get, 
  Put, 
  Delete, 
  Patch,
  Body, 
  Param, 
  Query, 
  UseInterceptors, 
  UploadedFiles, 
  HttpCode, 
  HttpStatus,
  UseGuards,
  Request
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiConsumes, ApiBody, ApiHeader, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CommunityService } from './community.service';
import { CreateSocialAppDto, UpdateSocialAppDto, SocialAppPaginationDto, AddMemberToGroupDto, RemoveMemberFromGroupDto, UpdateMemberRoleDto, CreatePostDto, UpdatePostDto, PostPaginationDto, UpdatePostPermissionDto, SendInviteDto, AcceptInviteDto, DeclineInviteDto, InvitePaginationDto } from './dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { GroupMemberRole } from 'src/app/schema/social.groupmember.schema';

@ApiTags('community')
@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post('/social-app')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'icon', maxCount: 1 },
    { name: 'cover_image', maxCount: 1 }
  ], { 
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ 
    description: 'Create social app with icon and cover image. The author will automatically be added as an admin member of the group.', 
    type: CreateSocialAppDto 
  })
  @HttpCode(HttpStatus.CREATED)
  async createSocialApp(
    @Body() body: CreateSocialAppDto,
    @UploadedFiles() files: { 
      icon?: Express.Multer.File[], 
      cover_image?: Express.Multer.File[] 
    }
  ) {
    try {
      if (!files.cover_image || files.cover_image.length === 0) {
        throw new Error('Cover image is required');
      }

      const iconFile = files.icon ? files.icon[0] : null;
      const coverImageFile = files.cover_image[0];

      return await this.communityService.createSocialApp(iconFile, coverImageFile, body);
    } catch (error) {
      throw error;
    }
  }

  @Get('/social-apps')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getSocialApps(@Query() query: SocialAppPaginationDto) {
    try {
      return await this.communityService.getSocialApps(query);
    } catch (error) {
      throw error;
    }
  }

  @Get('/social-app/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getSocialAppById(@Param('socialAppId') socialAppId: string) {
    try {
      return await this.communityService.getSocialAppById(socialAppId);
    } catch (error) {
      throw error;
    }
  }

  @Get('/social-app/:socialAppId/with-members')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getSocialAppWithMembers(@Param('socialAppId') socialAppId: string) {
    try {
      return await this.communityService.getSocialAppWithMembers(socialAppId);
    } catch (error) {
      throw error;
    }
  }

  @Put('/social-app/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'icon', maxCount: 1 },
    { name: 'cover_image', maxCount: 1 }
  ], { 
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ 
    description: 'Update social app with optional icon and cover image', 
    type: UpdateSocialAppDto 
  })
  @HttpCode(HttpStatus.OK)
  async updateSocialApp(
    @Param('socialAppId') socialAppId: string,
    @Body() body: UpdateSocialAppDto,
    @UploadedFiles() files: { 
      icon?: Express.Multer.File[], 
      cover_image?: Express.Multer.File[] 
    }
  ) {
    try {
      const iconFile = files.icon ? files.icon[0] : null;
      const coverImageFile = files.cover_image ? files.cover_image[0] : null;

      return await this.communityService.updateSocialApp(socialAppId, iconFile, coverImageFile, body);
    } catch (error) {
      throw error;
    }
  }

  @Delete('/social-app/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteSocialApp(@Param('socialAppId') socialAppId: string) {
    try {
      return await this.communityService.deleteSocialApp(socialAppId);
    } catch (error) {
      throw error;
    }
  }

  // Social Group Member Endpoints
  @Post('/group/add-member')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Add a user to a social app group',
    description: 'Adds a user to a specific social app group with an optional role'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'User added to group successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'User added to group successfully' },
        data: {
          type: 'object',
          properties: {
            socialGroupMemberId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            role: { type: 'string', enum: ['admin', 'user'] },
            createdOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Social app not found' })
  @ApiResponse({ status: 409, description: 'User is already a member of this group' })
  async addMemberToGroup(@Body() addMemberDto: AddMemberToGroupDto) {
    try {
      return await this.communityService.addMemberToGroup(addMemberDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete('/group/remove-member')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Remove a user from a social app group',
    description: 'Removes a user from a specific social app group'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User removed from group successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'User removed from group successfully' },
        data: {
          type: 'object',
          properties: {
            socialGroupMemberId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            removedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Social app not found or user is not a member' })
  async removeMemberFromGroup(@Body() removeMemberDto: RemoveMemberFromGroupDto) {
    try {
      return await this.communityService.removeMemberFromGroup(removeMemberDto);
    } catch (error) {
      throw error;
    }
  }

  @Get('/group/members/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get all members of a social app group',
    description: 'Retrieves all active members of a specific social app group'
  })
  @ApiParam({
    name: 'socialAppId',
    description: 'The ID of the social app group',
    example: 'social-app-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Group members retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Group members retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            socialAppId: { type: 'string' },
            totalMembers: { type: 'number' },
            members: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  socialGroupMemberId: { type: 'string' },
                  userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
                  role: { type: 'string', enum: ['admin', 'user'] },
                  joinedOn: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Social app not found' })
  async getGroupMembers(@Param('socialAppId') socialAppId: string) {
    try {
      return await this.communityService.getGroupMembers(socialAppId);
    } catch (error) {
      throw error;
    }
  }

  @Patch('/group/update-role/:socialAppId/:userId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update a member\'s role in a social app group',
    description: 'Updates the role of a specific user in a social app group'
  })
  @ApiParam({
    name: 'socialAppId',
    description: 'The ID of the social app group',
    example: 'social-app-123'
  })
  @ApiParam({
    name: 'userId',
    description: 'The ID of the user whose role to update',
    example: 'user-456'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Member role updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Member role updated successfully' },
        data: {
          type: 'object',
          properties: {
            socialGroupMemberId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            newRole: { type: 'string', enum: ['admin', 'user'] },
            updatedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Social app not found or user is not a member' })
  async updateMemberRole(
    @Param('socialAppId') socialAppId: string,
    @Param('userId') userId: string,
    @Body() updateRoleDto: UpdateMemberRoleDto
  ) {
    try {
      return await this.communityService.updateMemberRole(socialAppId, userId, updateRoleDto.role);
    } catch (error) {
      throw error;
    }
  }

  // Post Management Endpoints

  @Post('/post')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'mediaFiles', maxCount: 10 }
  ], { 
    storage: memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit per file
  }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ 
    description: 'Create a new post with optional media files (images, videos, PDFs)', 
    type: CreatePostDto 
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a new post in a social app group',
    description: 'Creates a new post with text content and optional media files. Permission is checked based on group settings. The userId field shows which group member created the post.'
  })

  async createPost(
    @Body() body: CreatePostDto,
    @UploadedFiles() files: { 
      mediaFiles?: Express.Multer.File[] 
    },
    @Request() req: any
  ) {
    try {
      const mediaFiles = files.mediaFiles || [];

      return await this.communityService.createPost(mediaFiles, body);
    } catch (error) {
      throw error;
    }
  }

  @Get('/posts/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get posts from a social app group',
    description: 'Retrieves posts from a specific social app group with pagination and filtering options. Each post includes userId to identify which group member created it.'
  })
  @ApiParam({
    name: 'socialAppId',
    description: 'The ID of the social app group',
    example: 'social-app-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Posts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Posts retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  socialPostId: { type: 'string', example: 'post-456' },
                  socialAppId: { type: 'string', example: 'group-789' },
                  userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
                  content: { type: 'string', example: 'Hello everyone! This is my first post in the group.' },
                  mediaUrls: { type: 'array', items: { type: 'string' } },
                  postType: { type: 'string' },
                  likesCount: { type: 'number' },
                  commentsCount: { type: 'number' },
                  sharesCount: { type: 'number' },
                  isPinned: { type: 'boolean' },
                  createdOn: { type: 'string', format: 'date-time' }
                }
              }
            },
            total: { type: 'number' },
            pageNumber: { type: 'number' },
            pageSize: { type: 'number' },
            totalPages: { type: 'number' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Social app not found' })
  async getPosts(
    @Param('socialAppId') socialAppId: string,
    @Query() query: PostPaginationDto
  ) {
    try {
      return await this.communityService.getPosts(socialAppId, query);
    } catch (error) {
      throw error;
    }
  }

  @Get('/post/:socialPostId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get a specific post by ID',
    description: 'Retrieves a specific post by its ID. The response includes userId to show which group member created the post.'
  })
  @ApiParam({
    name: 'socialPostId',
    description: 'The ID of the post',
    example: 'post-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Post retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Post retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            socialPostId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            content: { type: 'string' },
            mediaUrls: { type: 'array', items: { type: 'string' } },
            postType: { type: 'string' },
            likesCount: { type: 'number' },
            commentsCount: { type: 'number' },
            sharesCount: { type: 'number' },
            isPinned: { type: 'boolean' },
            isEdited: { type: 'boolean' },
            createdOn: { type: 'string', format: 'date-time' },
            modifiedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async getPostById(@Param('socialPostId') socialPostId: string) {
    try {
      return await this.communityService.getPostById(socialPostId);
    } catch (error) {
      throw error;
    }
  }

  @Put('/post/:socialPostId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'mediaFiles', maxCount: 10 }
  ], { 
    storage: memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit per file
  }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ 
    description: 'Update an existing post with optional new media files', 
    type: UpdatePostDto 
  })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update an existing post',
    description: 'Updates an existing post. Only the author or admins can update posts. The userId field shows which group member originally created the post.'
  })
  @ApiParam({
    name: 'socialPostId',
    description: 'The ID of the post to update',
    example: 'post-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Post updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Post updated successfully' },
        data: {
          type: 'object',
          properties: {
            socialPostId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            content: { type: 'string' },
            mediaUrls: { type: 'array', items: { type: 'string' } },
            postType: { type: 'string' },
            isPinned: { type: 'boolean' },
            isEdited: { type: 'boolean' },
            modifiedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - User can only edit their own posts' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async updatePost(
    @Param('socialPostId') socialPostId: string,
    @Body() body: UpdatePostDto,
    @UploadedFiles() files: { 
      mediaFiles?: Express.Multer.File[] 
    },
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      const mediaFiles = files.mediaFiles || [];

      return await this.communityService.updatePost(socialPostId, userId, mediaFiles, body);
    } catch (error) {
      throw error;
    }
  }

  @Delete('/post/:socialPostId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Delete a post',
    description: 'Deletes a post. Only the author or admins can delete posts. The userId field shows which group member created the post.'
  })
  @ApiParam({
    name: 'socialPostId',
    description: 'The ID of the post to delete',
    example: 'post-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Post deleted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Post deleted successfully' },
        data: {
          type: 'object',
          properties: {
            socialPostId: { type: 'string' },
            socialAppId: { type: 'string' },
            userId: { type: 'string', description: 'ID of the user who created the post', example: 'user-123' },
            isDeleted: { type: 'boolean', example: true },
            modifiedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - User can only delete their own posts' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async deletePost(@Param('socialPostId') socialPostId: string, @Request() req: any) {
    try {
      const userId = req.user.userId || req.user.id;

      return await this.communityService.deletePost(socialPostId, userId);
    } catch (error) {
      throw error;
    }
  }

  @Patch('/social-app/:socialAppId/post-permission')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update post permission for a social app group',
    description: 'Updates the post permission setting for a social app group. Only admins can change this setting.'
  })
  @ApiParam({
    name: 'socialAppId',
    description: 'The ID of the social app group',
    example: 'social-app-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Post permission updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Post permission updated successfully' },
        data: {
          type: 'object',
          properties: {
            socialAppId: { type: 'string' },
            postPermission: { type: 'string', enum: ['admin', 'member'] },
            updatedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - Only admins can update post permissions' })
  @ApiResponse({ status: 404, description: 'Social app not found' })
  async updatePostPermission(
    @Param('socialAppId') socialAppId: string,
    @Body() body: UpdatePostPermissionDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;

      return await this.communityService.updatePostPermission(socialAppId, userId, body);
    } catch (error) {
      throw error;
    }
  }

  // Social App Invite Endpoints

  @Post('/invite/send')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Send invites to users for a social app',
    description: 'Sends invites to multiple users to join a social app group. Only admins can send invites.'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Invites sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Invites processed successfully' },
        data: {
          type: 'object',
          properties: {
            successfulInvites: { type: 'number', example: 2 },
            failedInvitesCount: { type: 'number', example: 1 },
            invites: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  inviteId: { type: 'string' },
                  socialAppId: { type: 'string' },
                  invitedUserId: { type: 'string' },
                  invitedByUserId: { type: 'string' },
                  message: { type: 'string' },
                  expiresOn: { type: 'string', format: 'date-time' },
                  createdOn: { type: 'string', format: 'date-time' }
                }
              }
            },
            failedInviteDetails: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  userId: { type: 'string' },
                  reason: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - Only admins can send invites' })
  @ApiResponse({ status: 404, description: 'Social app not found' })
  async sendInviteToUsers(
    @Body() sendInviteDto: SendInviteDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      return await this.communityService.sendInviteToUsers(sendInviteDto, userId);
    } catch (error) {
      throw error;
    }
  }

  @Post('/invite/accept')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Accept a social app invite',
    description: 'Accepts an invite to join a social app group. The user will be automatically added as a member.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Invite accepted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Invite accepted successfully' },
        data: {
          type: 'object',
          properties: {
            inviteId: { type: 'string' },
            socialAppId: { type: 'string' },
            acceptedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid invite or invite expired' })
  @ApiResponse({ status: 404, description: 'Invite not found' })
  @ApiResponse({ status: 409, description: 'User is already a member of this group' })
  async acceptInvite(
    @Body() acceptInviteDto: AcceptInviteDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      return await this.communityService.acceptInvite(acceptInviteDto, userId);
    } catch (error) {
      throw error;
    }
  }

  @Post('/invite/decline')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Decline a social app invite',
    description: 'Declines an invite to join a social app group.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Invite declined successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Invite declined successfully' },
        data: {
          type: 'object',
          properties: {
            inviteId: { type: 'string' },
            socialAppId: { type: 'string' },
            declinedOn: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid invite' })
  @ApiResponse({ status: 404, description: 'Invite not found' })
  async declineInvite(
    @Body() declineInviteDto: DeclineInviteDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      return await this.communityService.declineInvite(declineInviteDto, userId);
    } catch (error) {
      throw error;
    }
  }

  @Get('/invites/my-invites')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get user\'s invites',
    description: 'Retrieves all invites received by the current user with pagination and filtering options.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User invites retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'User invites retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            invites: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  inviteId: { type: 'string' },
                  socialAppId: { type: 'object' },
                  invitedByUserId: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'accepted', 'declined', 'expired'] },
                  message: { type: 'string' },
                  createdOn: { type: 'string', format: 'date-time' },
                  expiresOn: { type: 'string', format: 'date-time' },
                  acceptedOn: { type: 'string', format: 'date-time' },
                  declinedOn: { type: 'string', format: 'date-time' }
                }
              }
            },
            total: { type: 'number' },
            pageNumber: { type: 'number' },
            pageSize: { type: 'number' },
            totalPages: { type: 'number' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async getUserInvites(
    @Query() query: InvitePaginationDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      return await this.communityService.getUserInvites(userId, query);
    } catch (error) {
      throw error;
    }
  }

  @Get('/invites/sent/:socialAppId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get sent invites for a social app',
    description: 'Retrieves all invites sent by the current user for a specific social app. Only admins can view sent invites.'
  })
  @ApiParam({
    name: 'socialAppId',
    description: 'The ID of the social app',
    example: 'social-app-123'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Sent invites retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Sent invites retrieved successfully' },
        data: {
          type: 'object',
          properties: {
            invites: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  inviteId: { type: 'string' },
                  socialAppId: { type: 'string' },
                  invitedUserId: { type: 'string' },
                  status: { type: 'string', enum: ['pending', 'accepted', 'declined', 'expired'] },
                  message: { type: 'string' },
                  createdOn: { type: 'string', format: 'date-time' },
                  expiresOn: { type: 'string', format: 'date-time' },
                  acceptedOn: { type: 'string', format: 'date-time' },
                  declinedOn: { type: 'string', format: 'date-time' }
                }
              }
            },
            total: { type: 'number' },
            pageNumber: { type: 'number' },
            pageSize: { type: 'number' },
            totalPages: { type: 'number' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - Only admins can view sent invites' })
  async getSentInvites(
    @Param('socialAppId') socialAppId: string,
    @Query() query: InvitePaginationDto,
    @Request() req: any
  ) {
    try {
      const userId = req.user.userId || req.user.id;
      return await this.communityService.getSentInvites(userId, socialAppId, query);
    } catch (error) {
      throw error;
    }
  }
}
