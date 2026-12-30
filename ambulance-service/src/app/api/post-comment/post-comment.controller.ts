import { Controller, Post, Body, Get, Param, Patch, Delete, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PostCommentService } from './post-comment.service';
import { CreateCommentDto, UpdateCommentDto, GetPostCommentsDto, DeleteCommentDto } from './dto/post-comment.dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('post-comments')
@Controller('post-comments')
export class PostCommentController {
  constructor(private readonly postCommentService: PostCommentService) {}

  @Post('create')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new comment' })
  @ApiResponse({ status: 201, description: 'Comment created successfully' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  async createComment(@Body() createCommentDto: CreateCommentDto, @Req() req: any) {
    return this.postCommentService.createComment(createCommentDto);
  }

  @Patch('update/:commentId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update a comment' })
  @ApiResponse({ status: 200, description: 'Comment updated successfully' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - can only update own comments' })
  async updateComment(
    @Param('commentId') commentId: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @Req() req: any
  ) {
    return this.postCommentService.updateComment(commentId, updateCommentDto, req.user.userId);
  }

  @Delete('delete/:commentId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiResponse({ status: 200, description: 'Comment deleted successfully' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - can only delete own comments' })
  async deleteComment(@Param('commentId') commentId: string, @Req() req: any) {
    return this.postCommentService.deleteComment(commentId, req.user.userId);
  }

  @Get('post/:socialPostId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all comments for a post' })
  @ApiResponse({ status: 200, description: 'Comments retrieved successfully' })
  async getPostComments(@Param('socialPostId') socialPostId: string) {
    return this.postCommentService.getPostComments(socialPostId);
  }

  @Get('replies/:commentId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get replies for a comment' })
  @ApiResponse({ status: 200, description: 'Replies retrieved successfully' })
  async getCommentReplies(@Param('commentId') commentId: string) {
    return this.postCommentService.getCommentReplies(commentId);
  }

  @Get('user')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all comments by current user' })
  @ApiResponse({ status: 200, description: 'User comments retrieved successfully' })
  async getUserComments(@Req() req: any) {
    return this.postCommentService.getUserComments(req.user.userId);
  }
}
