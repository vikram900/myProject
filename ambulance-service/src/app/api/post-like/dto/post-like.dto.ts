import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LikePostDto {
  @ApiProperty({ description: 'Social Post ID to like' })
  @IsString()
  @IsNotEmpty()
  socialPostId: string;
  @ApiProperty({ description: 'User ID to like the post' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class UnlikePostDto {
  @ApiProperty({ description: 'Social Post ID to unlike' })
  @IsString()
  @IsNotEmpty()
  socialPostId: string;
  @ApiProperty({ description: 'User ID to unlike the post' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}

export class GetPostLikesDto {
  @ApiProperty({ description: 'Social Post ID to get likes for' })
  @IsString()
  @IsNotEmpty()
  socialPostId: string;
  @ApiProperty({ description: 'User ID to get likes for' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}
