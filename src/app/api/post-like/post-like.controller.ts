import { Controller, Post, Body, Get, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PostLikeService } from './post-like.service';
import { LikePostDto, UnlikePostDto, GetPostLikesDto } from './dto/post-like.dto';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';

@ApiTags('post-likes')
@Controller('post-likes')
export class PostLikeController {
  constructor(private readonly postLikeService: PostLikeService) {}

  @Post('like')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Like a post' })
  @ApiResponse({ status: 201, description: 'Post liked successfully' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  @ApiResponse({ status: 409, description: 'Post already liked' })
  async likePost(@Body() likePostDto: LikePostDto, @Req() req: any) {
    return this.postLikeService.likePost(likePostDto);
  }

  @Post('unlike')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Unlike a post' })
  @ApiResponse({ status: 200, description: 'Post unliked successfully' })
  @ApiResponse({ status: 404, description: 'Post or like not found' })
  async unlikePost(@Body() unlikePostDto: UnlikePostDto, @Req() req: any) {
    return this.postLikeService.unlikePost(unlikePostDto,);
  }

  @Get('post/:socialPostId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all likes for a post' })
  @ApiResponse({ status: 200, description: 'Likes retrieved successfully' })
  async getPostLikes(@Param('socialPostId') socialPostId: string) {
    return this.postLikeService.getPostLikes(socialPostId);
  }

  // @Get('user')
  // @ApiHeader({
  //   name: 'x-access-token',
  //   required: true
  // })
  // @UseGuards(JwtAuthGuard)
  // @ApiOperation({ summary: 'Get all likes by current user' })
  // @ApiResponse({ status: 200, description: 'User likes retrieved successfully' })
  // async getUserLikes(@Req() req: any) {
  //   return this.postLikeService.getUserLikes(req.user.userId);
  // }

  // @Get('check/:socialPostId')
  // @ApiHeader({
  //   name: 'x-access-token',
  //   required: true
  // })
  // @UseGuards(JwtAuthGuard)
  // @ApiOperation({ summary: 'Check if current user liked a post' })
  // @ApiResponse({ status: 200, description: 'Like status retrieved successfully' })
  // async isPostLikedByUser(@Param('socialPostId') socialPostId: string, @Req() req: any) {
  //   return this.postLikeService.isPostLikedByUser(socialPostId);
  // }
}
