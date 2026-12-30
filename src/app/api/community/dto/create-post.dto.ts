import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';
import { PostType, PostPrivacy } from 'src/app/schema/social.post.schema';

export class CreatePostDto {
  @ApiProperty({ description: 'Social app ID where the post will be created', example: 'e5232a3b-24b2-4c65-a2b6-f8203d1d433d' })
  @IsString()
  socialAppId: string;

  @ApiProperty({ description: 'Content/text of the post', example: 'This is a sample post content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'User ID who is creating the post', example: 'e5232a3b-24b2-4c65-a2b6-f8203d1d433d' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Type of post', enum: PostType, example: PostType.TEXT, required: false })
  @IsOptional()
  @IsEnum(PostType)
  postType?: PostType;

  @ApiProperty({ description: 'Privacy setting for the post', enum: PostPrivacy, example: PostPrivacy.PUBLIC, required: false })
  @IsOptional()
  @IsEnum(PostPrivacy)
  privacy?: PostPrivacy;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
    description: 'Media files (images, videos, PDFs) to upload with the post',
  })
  mediaFiles?: Express.Multer.File[];
}
